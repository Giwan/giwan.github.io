import type { TTool, TToolCatalog } from "../../types/tools.d";
import { poolAll } from "./pool";

export type FetchResult = { status: number; finalUrl: string };
export type FetchUrl = (url: string, method: "HEAD" | "GET") => Promise<FetchResult>;

export type UrlCheck = {
    slug: string;
    title: string;
    url: string;
    status: "ok" | "broken" | "inconclusive";
    httpStatus?: number;
    finalUrl?: string;
    error?: string;
};

export type AuditReport = {
    checkedAt: string;
    total: number;
    ok: number;
    broken: number;
    inconclusive: number;
    issues: UrlCheck[];
};

export type AuditDependencies = {
    fetchUrl: FetchUrl;
    now: () => Date;
    writeReport: (report: AuditReport) => void;
    log?: (message: string) => void;
    concurrency?: number;
};

const BOT_BLOCK_STATUSES = new Set([401, 403, 405, 429]);

type Attempt = { result?: FetchResult; error?: string };

export const classifyStatus = (status?: number): UrlCheck["status"] => {
    if (status !== undefined && status >= 200 && status < 400) return "ok";
    if (status !== undefined && BOT_BLOCK_STATUSES.has(status)) return "inconclusive";
    return "broken";
};

const toCheck = (
    tool: TTool,
    slug: string,
    status: UrlCheck["status"],
    attempt: Attempt
): UrlCheck => ({
    slug,
    title: tool.title,
    url: tool.url,
    status,
    ...(attempt.result ? {
        httpStatus: attempt.result.status,
        finalUrl: attempt.result.finalUrl,
    } : {}),
    ...(attempt.error ? { error: attempt.error } : {}),
});

export const createUrlAuditor = ({
    fetchUrl,
    now,
    writeReport,
    log = () => {},
    concurrency = 8,
}: AuditDependencies) => {
    const attempt = async (url: string, method: "HEAD" | "GET"): Promise<Attempt> => {
        try {
            return { result: await fetchUrl(url, method) };
        } catch (error) {
            return { error: error instanceof Error ? error.message : String(error) };
        }
    };

    const checkUrl = async (slug: string, tool: TTool): Promise<UrlCheck> => {
        log(`HEAD ${slug}`);
        const head = await attempt(tool.url, "HEAD");
        if (classifyStatus(head.result?.status) === "ok") {
            return toCheck(tool, slug, "ok", head);
        }

        log(`GET ${slug}`);
        const get = await attempt(tool.url, "GET");
        const status = classifyStatus(get.result?.status ?? head.result?.status);
        return toCheck(tool, slug, status, get.result ? get : head);
    };

    const audit = async (catalog: TToolCatalog): Promise<AuditReport> => {
        const entries = Object.entries(catalog);
        const checks = await poolAll(entries, concurrency, ([slug, tool]) =>
            checkUrl(slug, tool)
        );

        const report: AuditReport = {
            checkedAt: now().toISOString(),
            total: checks.length,
            ok: checks.filter((check) => check.status === "ok").length,
            broken: checks.filter((check) => check.status === "broken").length,
            inconclusive: checks.filter((check) => check.status === "inconclusive").length,
            issues: checks.filter((check) => check.status !== "ok"),
        };

        writeReport(report);
        return report;
    };

    return { checkUrl, audit };
};
