import catalog from "../../data/tools";
import { validateCatalog, validateTool } from "./validation";
import { slugFromUrl } from "./domain";
import type { TTool, TToolCatalog } from "../../types/tools.d";

const NOW = new Date("2026-12-22T00:00:00Z");

const makeTool = (overrides: Partial<TTool> = {}): TTool => ({
    title: "Example",
    url: "https://example.com/",
    description: "A tool with a sufficiently long description for validation.",
    pricing: { kind: "free" },
    category: "Developer",
    labels: ["engineering"],
    lastVerified: "2026-12-22",
    ...overrides,
});

describe("pure tool validation", () => {
    it("accepts a valid tool", () => {
        expect(validateTool("example.com", makeTool(), NOW).isValid).toBe(true);
    });

    it("rejects a slug that does not match the canonical URL", () => {
        const result = validateTool("wrong-slug", makeTool(), NOW);

        expect(result.errors).toEqual(
            expect.arrayContaining([
                expect.objectContaining({ field: "slug" }),
            ])
        );
    });

    it.each([
        ["url", { url: "not-a-url" }],
        ["category", { category: "Removed" }],
        ["alsoIn", { alsoIn: ["Removed"] }],
        ["alsoIn", { alsoIn: ["Developer"] }],
        ["alsoIn", { alsoIn: ["IDE", "IDE"] }],
        ["europeanCountry", { europeanCountry: "US" }],
        ["labels", { labels: ["undefined-label"] }],
        ["pricing.amount", { pricing: { kind: "paid", amount: 0, currency: "USD" } as const }],
        ["pricing.currency", { pricing: { kind: "paid", amount: 5, currency: "XXX" } as const }],
        ["pricing", { pricing: { kind: "trial" } }],
        ["rating.stars", { rating: { stars: 0, reason: "A reason that is long enough." } }],
        ["rating.stars", { rating: { stars: 6, reason: "A reason that is long enough." } }],
        ["rating.stars", { rating: { stars: 4.5, reason: "A reason that is long enough." } }],
        ["rating.reason", { rating: { stars: 4 } }],
        ["rating.reason", { rating: { stars: 4, reason: "Too short" } }],
        ["rating.reason", { rating: { stars: 4, reason: "x".repeat(91) } }],
        ["lastVerified", { lastVerified: "2026-13-40" }],
        ["lastVerified", { lastVerified: "2099-01-01" }],
        ["description", { description: "Too short" }],
    ])("rejects invalid %s", (field, overrides) => {
        const slug = field === "url" ? "invalid" : slugFromUrl("https://example.com/");
        const result = validateTool(slug, makeTool(overrides as Partial<TTool>), NOW);
        expect(result.errors.some((issue) => issue.field === field)).toBe(true);
    });

    it("detects duplicate titles and URLs across entries", () => {
        const duplicateCatalog: TToolCatalog = {
            "a.example": makeTool({ title: "Same", url: "https://a.example/" }),
            "b.example": makeTool({ title: "Same", url: "https://b.example/" }),
            "c.example": makeTool({ title: "Other", url: "https://a.example/" }),
        };

        const result = validateCatalog(duplicateCatalog, NOW);
        expect(result.isValid).toBe(false);
        expect(result.errors.filter((issue) => issue.field === "title")).toHaveLength(1);
        expect(result.errors.filter((issue) => issue.field === "url")).toHaveLength(1);
    });

    it.each<[string, Partial<TTool>]>([
        ["is not in the catalog", { europeanCountry: "NL", alternativeTo: ["Gone"] }],
        ["is European too", { europeanCountry: "NL", alternativeTo: ["European"] }],
        ["replaces nothing", { europeanCountry: "NL", alternativeTo: [] }],
        ["is named twice", { europeanCountry: "NL", alternativeTo: ["Known", "Known"] }],
        ["belongs to a tool without a European country", { alternativeTo: ["Known"] }],
    ])("rejects an alternative that %s", (_, overrides) => {
        const withTool = (tool: Partial<TTool>): TToolCatalog => ({
            "known.example": makeTool({ title: "Known", url: "https://known.example/" }),
            "european.example": makeTool({ title: "European", url: "https://european.example/", europeanCountry: "FR" }),
            "tool.example": makeTool({ title: "Tool", url: "https://tool.example/", ...tool }),
        });

        const fields = (tool: Partial<TTool>) =>
            validateCatalog(withTool(tool), NOW).errors.map((issue) => issue.field);
        expect(fields(overrides)).toEqual(["alternativeTo"]);
        expect(fields({ europeanCountry: "NL", alternativeTo: ["Known"] })).toEqual([]);
    });

    it("validates the real canonical catalog", () => {
        // The catalog changes over time, so check its dates against the real clock.
        const result = validateCatalog(catalog, new Date());
        expect(result.errors).toEqual([]);
        expect(result.warnings).toEqual([]);
    });
});
