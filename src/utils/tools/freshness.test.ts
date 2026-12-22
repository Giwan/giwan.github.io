import { analyzeFreshness } from "./freshness";
import type { TToolCatalog } from "../../types/tools.d";

const NOW = new Date("2026-12-22T00:00:00Z");

const tool = (lastVerified?: string) => ({
    title: "Example",
    url: "https://example.com/",
    description: "A tool with a sufficiently long description for validation.",
    pricing: { kind: "free" } as const,
    category: "Developer" as const,
    labels: ["engineering" as const],
    ...(lastVerified ? { lastVerified } : {}),
});

describe("freshness analysis", () => {
    it("classifies tools by verification age", () => {
        const catalog: TToolCatalog = {
            "fresh.example": tool("2026-12-01"),
            "review.example": tool("2026-08-01"),
            "stale.example": tool("2026-01-01"),
            "unknown.example": tool(),
        };

        const report = analyzeFreshness(catalog, NOW);

        expect(report.total).toBe(4);
        expect(report.withLastVerified).toBe(3);
        expect(report.neverVerified).toBe(1);
        expect(report.fresh).toBe(1);
        expect(report.stale.map((issue) => issue.slug)).toEqual(["stale.example"]);
        expect(report.needsReview.map((issue) => [issue.slug, issue.priority])).toEqual([
            ["review.example", "medium"],
            ["unknown.example", "high"],
        ]);
        expect(report.checkedAt).toBe(NOW.toISOString());
    });
});
