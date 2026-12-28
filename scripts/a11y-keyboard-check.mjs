/**
 * Keyboard-only walkthrough of the built site in headless Chrome.
 *
 * Verifies the behaviours axe cannot: visible focus, skip links, Escape and
 * focus restoration in modals, shortcut guards, and focus on dynamic updates.
 *
 * Usage: node scripts/a11y-keyboard-check.mjs
 */
import puppeteer from "puppeteer";
import { createStaticServer, findChromeExecutable } from "./a11y-server.mjs";

const results = [];

const check = async (name, run) => {
  try {
    await run();
    results.push({ name, ok: true });
    console.log(`  PASS  ${name}`);
  } catch (error) {
    results.push({ name, ok: false, error: error.message });
    console.log(`  FAIL  ${name}: ${error.message}`);
  }
};

const assert = (condition, message) => {
  if (!condition) throw new Error(message);
};

const active = (page) =>
  page.evaluate(() => {
    const el = document.activeElement;
    return el ? { tag: el.tagName, id: el.id, name: el.getAttribute("aria-label") || el.textContent?.trim().slice(0, 60), role: el.getAttribute("role") } : null;
  });

const outlineOfFocused = (page) =>
  page.evaluate(() => {
    const el = document.activeElement;
    if (!el || el === document.body) return null;
    const style = getComputedStyle(el);
    return { style: style.outlineStyle, width: parseFloat(style.outlineWidth), color: style.outlineColor };
  });

const hasVisibleFocus = (outline) =>
  outline !== null && outline.style !== "none" && outline.width >= 2;

const main = async () => {
  const server = await createStaticServer();
  const baseUrl = `http://127.0.0.1:${server.address().port}`;
  const browser = await puppeteer.launch({
    headless: true,
    executablePath: await findChromeExecutable(),
    args: ["--no-sandbox"],
  });

  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1280, height: 900 });

    await check("first Tab reaches a visible Skip to main content link", async () => {
      await page.goto(baseUrl + "/", { waitUntil: "networkidle2" });
      await page.keyboard.press("Tab");
      const focus = await active(page);
      assert(focus.name?.includes("Skip to main content"), `expected skip link, got ${JSON.stringify(focus)}`);
      assert(hasVisibleFocus(await outlineOfFocused(page)), "skip link has no visible focus indicator");
      await page.keyboard.press("Enter");
      const after = await active(page);
      assert(after.id === "main-content", `Enter on skip link should focus main-content, got ${JSON.stringify(after)}`);
    });

    await check("Tab traversal keeps a visible focus indicator", async () => {
      await page.goto(baseUrl + "/", { waitUntil: "networkidle2" });
      const missing = [];
      for (let i = 0; i < 30; i += 1) {
        await page.keyboard.press("Tab");
        const outline = await outlineOfFocused(page);
        const focus = await active(page);
        if (!hasVisibleFocus(outline)) missing.push(`${i}: ${JSON.stringify(focus)} ${JSON.stringify(outline)}`);
      }
      assert(missing.length === 0, `focus invisible on ${missing.length} stops: ${missing.slice(0, 3).join("; ")}`);
    });

    await check("Ctrl+/ skips to main content and respects typing", async () => {
      await page.goto(baseUrl + "/search/", { waitUntil: "networkidle2" });
      await page.keyboard.down("Control");
      await page.keyboard.press("/");
      await page.keyboard.up("Control");
      assert((await active(page)).id === "main-content", "Ctrl+/ did not focus main content");

      await page.keyboard.press("Tab");
      await page.type("#article-search", "abc");
      await page.keyboard.down("Control");
      await page.keyboard.press("/");
      await page.keyboard.up("Control");
      const after = await active(page);
      assert(after.id === "article-search", `Ctrl+/ hijacked typing: ${JSON.stringify(after)}`);
    });

    await check("Ctrl/Cmd+K navigates to search", async () => {
      await page.goto(baseUrl + "/", { waitUntil: "networkidle2" });
      await page.keyboard.down("Control");
      await page.keyboard.press("k");
      await page.keyboard.up("Control");
      await page.waitForNavigation({ waitUntil: "networkidle2" });
      assert(page.url().endsWith("/search/"), `expected /search/, got ${page.url()}`);
    });

    await check("search field supports ArrowDown and Escape clearing", async () => {
      await page.goto(baseUrl + "/search/", { waitUntil: "networkidle2" });
      await page.type("#article-search", "react");
      await page.keyboard.press("ArrowDown");
      const result = await active(page);
      assert(result.tag === "A" && result.name?.length > 0, `ArrowDown did not focus a result: ${JSON.stringify(result)}`);
      await page.focus("#article-search");
      await page.keyboard.press("Escape");
      const value = await page.$eval("#article-search", (el) => el.value);
      assert(value === "", `Escape did not clear the query: ${value}`);
    });

    await check("accessibility dialog traps focus, closes on Escape, and restores focus", async () => {
      await page.goto(baseUrl + "/", { waitUntil: "networkidle2" });
      await page.evaluate(() =>
        document.querySelector('button[aria-label="Accessibility settings"]')?.scrollIntoView()
      );
      await page.waitForFunction(() => document.querySelector('button[aria-label="Accessibility settings"]')?.closest("astro-island")?.hasAttribute("ssr") === false);
      await page.focus('button[aria-label="Accessibility settings"]');
      await page.keyboard.press("Enter");
      await page.waitForFunction(() => document.getElementById("accessibility-controls-panel")?.open);
      const inside = await page.evaluate(() => document.getElementById("accessibility-controls-panel")?.contains(document.activeElement));
      assert(inside, "focus did not move into the accessibility dialog");

      for (let i = 0; i < 12; i += 1) {
        await page.keyboard.press("Tab");
        const escaped = await page.evaluate(() => {
          const dialog = document.getElementById("accessibility-controls-panel");
          const el = document.activeElement;
          return el !== document.body && el !== dialog && !dialog?.contains(el);
        });
        assert(!escaped, `Tab ${i} escaped the accessibility dialog`);
      }

      await page.keyboard.press("Escape");
      await page.waitForFunction(() => !document.getElementById("accessibility-controls-panel")?.open);
      const returned = await active(page);
      assert(returned.name === "Accessibility settings", `focus not restored to trigger: ${JSON.stringify(returned)}`);
    });

    await check("disabling Keyboard Navigation turns off / shortcut immediately", async () => {
      await page.goto(baseUrl + "/tools/", { waitUntil: "networkidle2" });
      await page.waitForFunction(() => !document.querySelector("[data-tool-filter]")?.hidden);
      await page.keyboard.press("/");
      assert((await active(page)).id === "tool-filter", "/ did not focus the tool filter");

      await page.evaluate(() => {
        localStorage.setItem("accessibility-preferences", JSON.stringify({
          reducedMotion: false, screenReaderAnnouncements: true, focusManagement: true, keyboardNavigation: false,
        }));
      });
      await page.goto(baseUrl + "/tools/", { waitUntil: "networkidle2" });
      await page.waitForFunction(() => !document.querySelector("[data-tool-filter]")?.hidden);
      await page.focus('a[href="/search/"]');
      await page.keyboard.press("/");
      const after = await active(page);
      assert(after.id !== "tool-filter", "/ shortcut still active after disabling Keyboard Navigation");
      await page.evaluate(() => localStorage.removeItem("accessibility-preferences"));
    });

    await check("mobile menu is a keyboard-accessible dialog with Escape and focus return", async () => {
      await page.setViewport({ width: 375, height: 812 });
      await page.goto(baseUrl + "/", { waitUntil: "networkidle2" });
      await page.waitForFunction(() => Boolean(document.querySelector(".menu-button")));
      await page.focus(".menu-button");
      await page.keyboard.press("Enter");
      await page.waitForFunction(() => Boolean(document.querySelector('[role="dialog"][aria-modal="true"]')));
      const inMenu = await page.evaluate(() => document.querySelector('[role="dialog"][aria-modal="true"]')?.contains(document.activeElement));
      assert(inMenu, "focus did not move into the mobile menu");

      for (let i = 0; i < 10; i += 1) {
        await page.keyboard.press("Tab");
        const stillInMenu = await page.evaluate(() => document.querySelector('[role="dialog"][aria-modal="true"]')?.contains(document.activeElement));
        assert(stillInMenu, `Tab ${i} escaped the mobile menu`);
      }

      await page.keyboard.press("Escape");
      await page.waitForFunction(() => !document.querySelector('[role="dialog"][aria-modal="true"]'));
      const returned = await active(page);
      assert(returned.name === "Close navigation menu" || returned.name === "Open navigation menu",
        `focus not restored to hamburger: ${JSON.stringify(returned)}`);
      await page.setViewport({ width: 1280, height: 900 });
    });

    await check("skip link stays visible with reduced motion enabled", async () => {
      await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
      await page.goto(baseUrl + "/", { waitUntil: "networkidle2" });
      await page.keyboard.press("Tab");
      const outline = await outlineOfFocused(page);
      assert(hasVisibleFocus(outline), "skip link loses visible focus under reduced motion");
      const visible = await page.evaluate(() => {
        const el = document.activeElement;
        const rect = el.getBoundingClientRect();
        return rect.top >= 0 && rect.height > 0;
      });
      assert(visible, "skip link is off-screen under reduced motion");
      await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "no-preference" }]);
    });

    await check("More articles keeps focus predictable when the button disappears", async () => {
      await page.goto(baseUrl + "/", { waitUntil: "networkidle2" });
      await page.focus("#load-more-button");
      for (let i = 0; i < 6; i += 1) {
        const exists = await page.$("#load-more-button");
        if (!exists) break;
        await page.keyboard.press("Enter");
      }
      const focus = await active(page);
      assert(focus.tag === "A" && focus.name?.length > 0, `focus dropped after last batch: ${JSON.stringify(focus)}`);
      assert(hasVisibleFocus(await outlineOfFocused(page)), "focus after loading more articles is not visible");
    });
  } finally {
    await browser.close();
    server.close();
  }

  const failed = results.filter((r) => !r.ok);
  console.log(`\n${results.length - failed.length}/${results.length} keyboard checks passed.`);
  if (failed.length > 0) process.exitCode = 1;
};

await main();
