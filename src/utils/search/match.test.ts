import { describeMatches, matchesQuery, normalize } from "./match";

describe("matchesQuery", () => {
    const text = normalize("Café Editor for the terminal");

    it("ignores case, accents, word order, and extra spaces", () => {
        expect(matchesQuery(text, "CAFE")).toBe(true);
        expect(matchesQuery(text, "  terminal   café ")).toBe(true);
    });

    it("requires every word, and matches everything without a query", () => {
        expect(matchesQuery(text, "terminal database")).toBe(false);
        expect(matchesQuery(text, "   ")).toBe(true);
    });

    it("treats special characters as plain text", () => {
        expect(matchesQuery(text, ".*")).toBe(false);
        expect(matchesQuery(text, "[a-z]")).toBe(false);
    });
});

describe("describeMatches", () => {
    it("describes the result, and stays silent without a query", () => {
        const base = { total: 10, noun: "tools" } as const;
        expect(describeMatches({ ...base, matches: 3, query: "ai" })).toBe("Showing 3 of 10 tools.");
        expect(describeMatches({ ...base, matches: 0, query: " zz " })).toBe('No tools found for "zz".');
        expect(describeMatches({ ...base, matches: 10, query: " " })).toBe("");
    });
});
