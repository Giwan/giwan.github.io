import { describeMatches, matchesQuery, toSearchText } from "./filter";
import type { TTool } from "../../types/tools.d";

const tool: TTool = {
    title: "Café Editor",
    url: "https://editor.example/",
    description: "Edits code in the terminal.",
    pricing: { kind: "freemium" },
    category: "Agents (CLI)",
    labels: ["ai-powered", "opensource"],
};

describe("tool filter rules", () => {
    const text = toSearchText(tool);

    it.each(["Editor", "cafe", "CAFÉ", "terminal", "agents", "open", "free plan", "  code   ai "])(
        "finds the tool with %p",
        (query) => {
            expect(matchesQuery(text, query)).toBe(true);
        }
    );

    it("requires every word to match", () => {
        expect(matchesQuery(text, "terminal database")).toBe(false);
    });

    it("matches everything when the query is blank", () => {
        expect(matchesQuery(text, "")).toBe(true);
        expect(matchesQuery(text, "   ")).toBe(true);
    });

    it("treats special characters as plain text", () => {
        expect(matchesQuery(text, ".*")).toBe(false);
        expect(matchesQuery(text, "[a-z]")).toBe(false);
    });

    it("describes the result, and stays silent without a query", () => {
        expect(describeMatches(3, 10, "ai")).toBe("Showing 3 of 10 tools.");
        expect(describeMatches(0, 10, " zz ")).toBe('No tools match "zz". Try a shorter word.');
        expect(describeMatches(10, 10, " ")).toBe("");
    });
});
