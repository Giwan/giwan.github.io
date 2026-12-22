import type { AuditReport } from "./audit";
import { formatAuditSummary, needsAttention } from "./auditSummary";

export const AUDIT_ISSUE_TITLE = "Tools catalog: links to review";

export type IssueSyncDependencies = {
    /** Finds the open issue that an earlier audit created. */
    findOpenIssue: (title: string) => Promise<number | undefined>;
    createIssue: (title: string, body: string) => Promise<void>;
    updateIssue: (issueNumber: number, body: string) => Promise<void>;
    closeIssue: (issueNumber: number, body: string) => Promise<void>;
};

export type IssueAction = "created" | "updated" | "closed" | "none";

/** Keeps at most one open issue, which always shows the latest audit. */
export const createIssueSync = ({
    findOpenIssue,
    createIssue,
    updateIssue,
    closeIssue,
}: IssueSyncDependencies) =>
    async (report: AuditReport): Promise<IssueAction> => {
        const issueNumber = await findOpenIssue(AUDIT_ISSUE_TITLE);
        const body = formatAuditSummary(report);
        const isClean = needsAttention(report).length === 0;

        if (issueNumber === undefined) {
            if (isClean) return "none";
            await createIssue(AUDIT_ISSUE_TITLE, body);
            return "created";
        }
        if (isClean) {
            await closeIssue(issueNumber, body);
            return "closed";
        }
        await updateIssue(issueNumber, body);
        return "updated";
    };
