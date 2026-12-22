import type { AuditReport, UrlCheck } from "./audit";

/** Blocked sites are left out: a refused request says nothing about the link. */
export const needsAttention = (report: AuditReport): UrlCheck[] =>
    report.issues.filter((check) => check.status === "moved" || check.status === "broken");

/**
 * Shows a value from the network as inline code, so it cannot add links,
 * mentions, or table cells to a public issue.
 */
const asCode = (value: string): string => `\`${value.replace(/[`|\r\n]/g, " ").trim()}\``;

const withoutQuery = (url: string): string => url.split(/[?#]/)[0];

const describeResult = (check: UrlCheck): string => {
    if (check.status === "moved") return `Moved to ${asCode(withoutQuery(check.finalUrl ?? ""))}`;
    if (check.httpStatus !== undefined) return `Broken, HTTP ${check.httpStatus}`;
    return `Broken, ${asCode(check.error ?? "no response")}`;
};

export const formatAuditSummary = (report: AuditReport): string => {
    const checks = needsAttention(report);
    const intro =
        `Checked ${report.total} tools on ${report.checkedAt.slice(0, 10)}: ${report.moved} moved, ` +
        `${report.broken} broken, ${report.inconclusive} blocked the check.`;
    if (checks.length === 0) return `${intro}\n`;

    return [
        intro,
        "",
        "| Tool | Listed URL | Result |",
        "| --- | --- | --- |",
        ...checks.map(
            (check) => `| ${asCode(check.title)} | ${asCode(check.url)} | ${describeResult(check)} |`
        ),
        "",
        "Open each page before changing the catalog in `src/data/tools.ts`. A moved link can mean a new address, a new owner, or a retired product.",
        "",
    ].join("\n");
};
