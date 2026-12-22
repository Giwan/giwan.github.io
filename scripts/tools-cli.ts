#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import catalog from "../src/data/tools";
import { formatValidationIssues, validateCatalog } from "../src/utils/tools/validation";
import { analyzeFreshness } from "../src/utils/tools/freshness";
import { createUrlAuditor } from "../src/utils/tools/audit";
import type { FetchResult, FetchUrl } from "../src/utils/tools/audit";
import { formatAuditSummary } from "../src/utils/tools/auditSummary";
import { createIssueSync } from "../src/utils/tools/auditIssue";
import { createGitHubIssues } from "./github-issues";

const reportDir = path.join(path.dirname(fileURLToPath(import.meta.url)), "reports");

const writeText = (name: string, text: string) => {
    fs.mkdirSync(reportDir, { recursive: true });
    fs.writeFileSync(path.join(reportDir, name), text);
};

const writeJson = (name: string, report: unknown) =>
    writeText(name, `${JSON.stringify(report, null, 2)}\n`);

const fetchUrl: FetchUrl = async (url, method): Promise<FetchResult> => {
    const response = await fetch(url, {
        method,
        redirect: "follow",
        signal: AbortSignal.timeout(10000),
        headers: { "User-Agent": "Mozilla/5.0 (compatible; ToolsCLI/1.0)" },
    });
    return { status: response.status, finalUrl: response.url };
};

const main = async () => {
    const [command, ...flags] = process.argv.slice(2);
    const quick = flags.includes("--quick");
    const now = () => new Date();

    if (command === "validate") {
        const result = validateCatalog(catalog, now());
        const issues = formatValidationIssues(result);
        if (quick) {
            console.log(`Tools: ${Object.keys(catalog).length}, errors: ${result.errors.length}`);
        } else {
            console.log(`Validating ${Object.keys(catalog).length} tools...`);
            for (const issue of issues) console.log(issue);
        }
        if (!result.isValid) {
            console.error("Tool catalog validation failed.");
            process.exitCode = 1;
        } else if (!quick) {
            console.log("Tool catalog validation passed.");
        }
        return;
    }

    if (command === "urls") {
        const auditor = createUrlAuditor({
            fetchUrl,
            now,
            writeReport: (report) => {
                writeJson("audit-report.json", report);
                writeText("audit-summary.md", formatAuditSummary(report));
            },
            log: quick ? () => {} : (line) => console.log(line),
        });
        const report = await auditor.audit(catalog);
        console.log(
            `URL audit: ${report.ok} ok, ${report.moved} moved, ${report.broken} broken, ` +
            `${report.inconclusive} inconclusive`
        );
        console.log(`Reports written to ${reportDir}: audit-report.json, audit-summary.md`);

        if (flags.includes("--issue")) {
            const syncIssue = createIssueSync(createGitHubIssues(process.env));
            console.log(`GitHub issue: ${await syncIssue(report)}`);
        }
        return;
    }

    if (command === "freshness") {
        const report = analyzeFreshness(catalog, now());
        writeJson("freshness-report.json", report);
        console.log(
            `Freshness: ${report.fresh} fresh, ${report.needsReview.length} need review, ` +
            `${report.stale.length} stale, ${report.neverVerified} never verified`
        );
        console.log(`Report written to ${path.join(reportDir, "freshness-report.json")}`);
        return;
    }

    console.error(`Unknown command: ${command ?? "(none)"}`);
    console.error("Usage: tools-cli.ts <validate|urls|freshness> [--quick] [--issue]");
    process.exitCode = 1;
};

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
