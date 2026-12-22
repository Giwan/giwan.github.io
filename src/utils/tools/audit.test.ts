import { classifyStatus, createUrlAuditor } from "./audit";
import type { FetchResult, FetchUrl } from "./audit";
import type { TToolCatalog } from "../../types/tools.d";

const NOW = new Date("2026-12-22T00:00:00Z");

const tool = (url = "https://example.com/") => ({
    title: "Example",
    url,
    description: "A tool with a sufficiently long description for validation.",
    pricing: { kind: "free" } as const,
    category: "Developer" as const,
    labels: ["engineering" as const],
});

describe("URL audit factory", () => {
    it("classifies status codes", () => {
        expect(classifyStatus(200)).toBe("ok");
        expect(classifyStatus(302)).toBe("ok");
        expect(classifyStatus(403)).toBe("inconclusive");
        expect(classifyStatus(405)).toBe("inconclusive");
        expect(classifyStatus(404)).toBe("broken");
        expect(classifyStatus(500)).toBe("broken");
        expect(classifyStatus(undefined)).toBe("broken");
    });

    it("falls back from HEAD to GET when a site blocks HEAD", async () => {
        const calls: string[] = [];
        const fetchUrl: FetchUrl = async (url, method) => {
            calls.push(`${method} ${url}`);
            if (method === "HEAD") return { status: 405, finalUrl: url };
            return { status: 200, finalUrl: url };
        };

        const auditor = createUrlAuditor({
            fetchUrl,
            now: () => NOW,
            writeReport: () => {},
            log: (line) => calls.push(line),
        });

        const check = await auditor.checkUrl("example.com", tool());

        expect(calls).toEqual([
            "HEAD example.com",
            "HEAD https://example.com/",
            "GET example.com",
            "GET https://example.com/",
        ]);
        expect(check.status).toBe("ok");
        expect(check.httpStatus).toBe(200);
    });

    it("reports a scenario through injected dependencies without network or disk", async () => {
        const log: string[] = [];
        let written: unknown;
        const responses: Record<string, FetchResult> = {
            "https://ok.example/": { status: 200, finalUrl: "https://ok.example/" },
            "https://blocked.example/": { status: 403, finalUrl: "https://blocked.example/" },
            "https://gone.example/": { status: 404, finalUrl: "https://gone.example/" },
            "https://old.example/": { status: 200, finalUrl: "https://new.example/" },
        };
        const fetchUrl: FetchUrl = async (url) => responses[url];

        const catalog: TToolCatalog = {
            "ok.example": tool("https://ok.example/"),
            "blocked.example": tool("https://blocked.example/"),
            "gone.example": tool("https://gone.example/"),
            "old.example": tool("https://old.example/"),
        };

        const auditor = createUrlAuditor({
            fetchUrl,
            now: () => NOW,
            writeReport: (report) => { written = report; },
            log: (line) => log.push(line),
            concurrency: 1,
        });

        const report = await auditor.audit(catalog);

        expect(log).toEqual([
            "HEAD ok.example",
            "HEAD blocked.example",
            "GET blocked.example",
            "HEAD gone.example",
            "GET gone.example",
            "HEAD old.example",
        ]);
        expect(report).toEqual({
            checkedAt: NOW.toISOString(),
            total: 4,
            ok: 1,
            moved: 1,
            broken: 1,
            inconclusive: 1,
            issues: [
                {
                    slug: "blocked.example",
                    title: "Example",
                    url: "https://blocked.example/",
                    status: "inconclusive",
                    httpStatus: 403,
                    finalUrl: "https://blocked.example/",
                },
                {
                    slug: "gone.example",
                    title: "Example",
                    url: "https://gone.example/",
                    status: "broken",
                    httpStatus: 404,
                    finalUrl: "https://gone.example/",
                },
                {
                    slug: "old.example",
                    title: "Example",
                    url: "https://old.example/",
                    status: "moved",
                    httpStatus: 200,
                    finalUrl: "https://new.example/",
                },
            ],
        });
        expect(written).toBe(report);
    });
});
