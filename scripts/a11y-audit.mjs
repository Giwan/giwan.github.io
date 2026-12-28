/**
 * Accessibility audit of the built static site.
 *
 * Serves `docs/`, runs axe-core (WCAG 2.2 A/AA + best-practice) on every built
 * HTML page in light and dark themes, and checks keyboard reachability and
 * target sizes.
 *
 * Usage: node scripts/a11y-audit.mjs [--paths=/,/search/,...] [--json=report.json]
 */
import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import puppeteer from "puppeteer";
import { collectHtmlPaths, createStaticServer, findChromeExecutable } from "./a11y-server.mjs";

const AXE_SOURCE = resolve("node_modules/axe-core/axe.min.js");

export const htmlPathsFromArgs = (args) => {
  const flag = args.find((arg) => arg.startsWith("--paths="));
  if (!flag) return null;
  return flag.slice("--paths=".length).split(",").map((p) => p.trim()).filter(Boolean);
};

export const reportPathFromArgs = (args) =>
  args.find((arg) => arg.startsWith("--json="))?.slice("--json=".length) ?? null;

const runAxe = async (page, axeSource) => {
  await page.evaluate(axeSource);
  return page.evaluate(() =>
    window.axe.run(document, {
      runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"] },
    })
  );
};

const checkKeyboardBasics = async (page) =>
  page.evaluate(() => {
    const focusables = [...document.querySelectorAll("a[href], button, input, select, textarea, [tabindex]:not([tabindex='-1']), summary, dialog")];
    const reachable = focusables.filter((el) => {
      const style = getComputedStyle(el);
      return style.display !== "none" && style.visibility !== "hidden" && !el.closest("[hidden], [inert]");
    });
    const hasAccessibleName = (el) => {
      if (el.getAttribute("aria-label")?.trim() || el.getAttribute("aria-labelledby")?.trim() || el.getAttribute("title")?.trim()) return true;
      if (el.id && document.querySelector(`label[for="${CSS.escape(el.id)}"]`)) return true;
      if (el.closest("label")) return true;
      return Boolean((el.textContent || "").trim());
    };
    const isInlineLink = (el) =>
      el.tagName === "A" && Boolean(el.closest("p, li, blockquote, dd, td, .prose, article"));
    return {
      total: reachable.length,
      positiveTabIndex: reachable.filter((el) => el.tabIndex > 0).length,
      unlabelled: reachable.filter((el) => !hasAccessibleName(el)).map((el) => el.outerHTML.slice(0, 140)),
      smallTargets: reachable
        .filter((el) => !isInlineLink(el))
        .filter((el) => {
          const box = el.getBoundingClientRect();
          return box.width > 0 && box.height > 0 && (box.width < 24 || box.height < 24);
        })
        .map((el) => ({ html: el.outerHTML.slice(0, 140), width: Math.round(el.getBoundingClientRect().width), height: Math.round(el.getBoundingClientRect().height) })),
    };
  });

const auditPage = async (browser, baseUrl, path, axeSource, themes) => {
  const results = [];
  for (const theme of themes) {
    const page = await browser.newPage();
    await page.setViewport({ width: 1280, height: 900 });
    const consoleErrors = [];
    page.on("pageerror", (error) => consoleErrors.push(error.message));
    await page.goto(baseUrl + path, { waitUntil: "networkidle2" });
    if (theme === "dark") await page.evaluate(() => document.documentElement.classList.add("dark"));
    await page.waitForNetworkIdle({ idleTime: 200 }).catch(() => {});
    const axeResult = await runAxe(page, axeSource);
    const keyboard = await checkKeyboardBasics(page);
    results.push({ path, theme, violations: axeResult.violations, keyboard, consoleErrors });
    await page.close();
  }
  return results;
};

const formatViolations = (results) =>
  results.flatMap(({ path, theme, violations, keyboard, consoleErrors }) => [
    ...violations.map((v) => ({
      path, theme, id: v.id, impact: v.impact, help: v.help,
      nodes: v.nodes.map((n) => ({ target: n.target, html: n.html.slice(0, 200), summary: n.failureSummary })),
    })),
    ...(keyboard.positiveTabIndex > 0 ? [{ path, theme, id: "positive-tabindex", impact: "moderate", help: "Positive tabindex", nodes: [] }] : []),
    ...(keyboard.unlabelled.length ? [{ path, theme, id: "unlabelled-controls", impact: "serious", help: "Controls without accessible name", nodes: keyboard.unlabelled.map((html) => ({ html })) }] : []),
    ...(keyboard.smallTargets.length ? [{ path, theme, id: "small-targets", impact: "moderate", help: "Standalone targets smaller than 24x24px", nodes: keyboard.smallTargets.map((n) => ({ ...n })) }] : []),
    ...(consoleErrors.length ? [{ path, theme, id: "page-errors", impact: "serious", help: "Runtime errors", nodes: consoleErrors.map((html) => ({ html })) }] : []),
  ]);

const main = async () => {
  const args = process.argv.slice(2);
  const paths = htmlPathsFromArgs(args) ?? (await collectHtmlPaths());
  const jsonPath = reportPathFromArgs(args);
  const themes = args.includes("--light-only") ? ["light"] : ["light", "dark"];
  const axeSource = await readFile(AXE_SOURCE, "utf8");
  const server = await createStaticServer();
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;
  const browser = await puppeteer.launch({
    headless: true,
    executablePath: await findChromeExecutable(),
    args: ["--no-sandbox"],
  });
  const results = [];
  try {
    for (const path of paths) {
      results.push(...(await auditPage(browser, baseUrl, path, axeSource, themes)));
      process.stderr.write(`audited ${path}\n`);
    }
  } finally {
    await browser.close();
    server.close();
  }
  const violations = formatViolations(results);
  if (jsonPath) await writeFile(jsonPath, JSON.stringify({ pages: results.length, violations }, null, 2));
  const counts = Object.entries(
    violations.reduce((acc, v) => ({ ...acc, [v.id]: (acc[v.id] ?? 0) + v.nodes.length }), {})
  ).sort((a, b) => b[1] - a[1]);
  console.log(`Audited ${results.length} page/theme combinations; ${violations.length} violation groups.`);
  for (const [id, count] of counts) console.log(`  ${id}: ${count} nodes`);
  if (violations.length > 0) process.exitCode = 1;
};

await main();
