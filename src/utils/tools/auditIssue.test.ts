import type { AuditReport, UrlCheck } from "./audit";
import { createIssueSync } from "./auditIssue";
import { formatAuditSummary } from "./auditSummary";

const check = (overrides: Partial<UrlCheck>): UrlCheck => ({
    slug: "a.example",
    title: "Example",
    url: "https://a.example/",
    status: "broken",
    ...overrides,
});

const report = (issues: UrlCheck[]): AuditReport => ({
    checkedAt: "2026-12-22T06:00:00.000Z",
    total: 10,
    ok: 10 - issues.length,
    moved: issues.filter((issue) => issue.status === "moved").length,
    broken: issues.filter((issue) => issue.status === "broken").length,
    inconclusive: issues.filter((issue) => issue.status === "inconclusive").length,
    issues,
});

const BLOCKED = check({ status: "inconclusive", httpStatus: 403, title: "Blocked" });
const BROKEN = check({ httpStatus: 404 });

describe("formatAuditSummary", () => {
    it("lists moved and broken links, and leaves out blocked ones", () => {
        const summary = formatAuditSummary(
            report([
                BROKEN,
                BLOCKED,
                check({ title: "Old", status: "moved", httpStatus: 200, finalUrl: "https://new.example/?ref=1" }),
                check({ title: "Slow", error: "timeout" }),
            ])
        );

        expect(summary).toContain("| `Example` | `https://a.example/` | Broken, HTTP 404 |");
        expect(summary).toContain("| `Old` | `https://a.example/` | Moved to `https://new.example/` |");
        expect(summary).toContain("| `Slow` | `https://a.example/` | Broken, `timeout` |");
        expect(summary).not.toContain("Blocked");
    });

    it("keeps a hostile redirect inside its table cell", () => {
        const summary = formatAuditSummary(
            report([check({ status: "moved", finalUrl: "https://x.example/`|@someone\n# Hi" })])
        );
        const row = summary.split("\n").filter((line) => line.includes("x.example"));

        expect(row).toHaveLength(1);
        expect(row[0].match(/`/g)).toHaveLength(6);
        expect(row[0].match(/\|/g)).toHaveLength(4);
    });
});

describe("createIssueSync", () => {
    const run = async (openIssue: number | undefined, audit: AuditReport) => {
        const calls: string[] = [];
        const sync = createIssueSync({
            findOpenIssue: async () => openIssue,
            createIssue: async () => void calls.push("create"),
            updateIssue: async (issueNumber) => void calls.push(`update ${issueNumber}`),
            closeIssue: async (issueNumber) => void calls.push(`close ${issueNumber}`),
        });
        return { action: await sync(audit), calls };
    };

    it.each([
        ["opens an issue for a new problem", undefined, [BROKEN], "created", ["create"]],
        ["reuses the open issue", 7, [BROKEN], "updated", ["update 7"]],
        ["closes the issue once the links are fine", 7, [], "closed", ["close 7"]],
        ["does nothing when all is well", undefined, [], "none", []],
        ["opens no issue for blocked sites", undefined, [BLOCKED], "none", []],
    ])("%s", async (_, openIssue, issues, action, calls) => {
        expect(await run(openIssue, report(issues))).toEqual({ action, calls });
    });
});
