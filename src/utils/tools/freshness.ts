import type { TToolCatalog } from "../../types/tools.d";

export type FreshnessIssue = {
    slug: string;
    title: string;
    lastVerified?: string;
    reason: "never verified" | "stale" | "needs review";
    priority: "high" | "medium";
};

export type FreshnessReport = {
    checkedAt: string;
    total: number;
    withLastVerified: number;
    neverVerified: number;
    needsReview: FreshnessIssue[];
    stale: FreshnessIssue[];
    fresh: number;
};

const DAY_MS = 24 * 60 * 60 * 1000;
const REVIEW_AFTER_DAYS = 90;
const STALE_AFTER_DAYS = 180;

const daysSince = (date: string, now: Date): number => {
    const verified = new Date(`${date}T00:00:00Z`).getTime();
    return (now.getTime() - verified) / DAY_MS;
};

export const analyzeFreshness = (
    catalog: TToolCatalog,
    now: Date
): FreshnessReport => {
    const report: FreshnessReport = {
        checkedAt: now.toISOString(),
        total: 0,
        withLastVerified: 0,
        neverVerified: 0,
        needsReview: [],
        stale: [],
        fresh: 0,
    };

    for (const [slug, tool] of Object.entries(catalog)) {
        report.total += 1;

        if (!tool.lastVerified) {
            report.neverVerified += 1;
            report.needsReview.push({
                slug,
                title: tool.title,
                reason: "never verified",
                priority: "high",
            });
            continue;
        }

        report.withLastVerified += 1;
        const age = daysSince(tool.lastVerified, now);

        if (age > STALE_AFTER_DAYS) {
            report.stale.push({
                slug,
                title: tool.title,
                lastVerified: tool.lastVerified,
                reason: "stale",
                priority: "high",
            });
        } else if (age > REVIEW_AFTER_DAYS) {
            report.needsReview.push({
                slug,
                title: tool.title,
                lastVerified: tool.lastVerified,
                reason: "needs review",
                priority: "medium",
            });
        } else {
            report.fresh += 1;
        }
    }

    return report;
};
