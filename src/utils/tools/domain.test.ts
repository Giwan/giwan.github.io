import {
    groupByCountry,
    labelsOf,
    describePricing,
    formatAriaLabel,
    formatPrice,
    slugFromUrl,
    sortByRating,
} from "./domain";
import type { TStars, TTool } from "../../types/tools.d";

describe("tool domain rules", () => {
    describe("slugFromUrl", () => {
        it.each([
            ["https://www.notion.so/", "notion.so"],
            ["https://miro.com/", "miro.com"],
            ["https://github.com/features/copilot", "github.com/features-copilot"],
            ["https://github.com/features/copilot#cli", "github.com/features-copilot-cli"],
            ["https://chat.openai.com/", "chat.openai.com"],
        ])("maps %s to %s", (url, expected) => {
            expect(slugFromUrl(url)).toBe(expected);
        });

        it("keeps distinct URLs distinct", () => {
            expect(slugFromUrl("https://a.example/tool"))
                .not.toBe(slugFromUrl("https://b.example/tool"));
        });
    });

    describe("pricing", () => {
        it("formats free pricing", () => {
            expect(formatPrice({ kind: "paid", amount: 4.5, currency: "EUR" })).toBe("EUR 4.50");
            expect(formatPrice({ kind: "free" })).toBe("Free");
            expect(describePricing({ kind: "free" })).toBe("Free tool.");
        });

        it("does not call a tool with paid options simply free", () => {
            expect(formatPrice({ kind: "freemium" })).toBe("Free plan");
            expect(describePricing({ kind: "freemium" })).toBe("Free plan, with paid options.");
        });

        it.each([
            [{ kind: "paid", amount: 10, currency: "USD" } as const, "USD 10"],
            [{ kind: "paid", amount: 9.99, currency: "EUR" } as const, "EUR 9.99"],
            [{ kind: "paid", amount: 30, currency: "GBP" } as const, "GBP 30"],
        ])("formats paid pricing with a currency code and space", (pricing, expected) => {
            expect(formatPrice(pricing)).toBe(expected);
            expect(describePricing(pricing)).toBe(`Pricing starts at ${expected}.`);
        });
    });

    it("puts top rated tools first, unrated last, and keeps ties in order", () => {
        const make = (title: string, stars?: TStars): TTool => ({
            title,
            url: `https://${title}.example/`,
            description: "A tool.",
            pricing: { kind: "free" },
            category: "Developer",
            labels: [],
            rating: stars && { stars, reason: "A reason." },
        });
        const tools = [make("a"), make("b", 1), make("c", 4), make("d"), make("e", 5), make("f", 4)];

        expect(sortByRating(tools).map((tool) => tool.title)).toEqual(["e", "c", "f", "b", "a", "d"]);
        expect(tools.map((tool) => tool.title)).toEqual(["a", "b", "c", "d", "e", "f"]);
    });

    it("describes a tool for screen readers", () => {
        const tool: TTool = {
            title: "GitHub Copilot",
            url: "https://github.com/features/copilot",
            description: "AI code completion.",
            pricing: { kind: "paid", amount: 10, currency: "USD" },
            category: "IDE",
            labels: ["ai-powered"],
        };

        expect(formatAriaLabel(tool)).toBe(
            "Visit GitHub Copilot. AI code completion. Pricing starts at USD 10."
        );
        expect(formatAriaLabel({ ...tool, rating: { stars: 4, reason: "Works well." } })).toBe(
            "Visit GitHub Copilot. AI code completion. Pricing starts at USD 10. Rated 4 out of 5 stars: Works well."
        );
    });

    it("tells screen readers which tools a European tool can replace", () => {
        const tool: TTool = {
            title: "Example",
            url: "https://example.com",
            description: "Hosts static sites.",
            pricing: { kind: "free" },
            category: "Hosting",
            labels: ["hosting"],
            europeanCountry: "SE",
            alternativeTo: ["Netlify", "GitHub Pages"],
        };

        expect(formatAriaLabel(tool)).toBe(
            "Visit Example. Hosts static sites. European alternative to Netlify and GitHub Pages. Free tool."
        );
    });

    describe("labelsOf", () => {
        const base: TTool = {
            title: "Example",
            url: "https://example.com",
            description: "A description that is long enough.",
            pricing: { kind: "free" },
            category: "Hosting",
            labels: ["hosting"],
        };

        it("shows only the tool's own labels when no European country is set", () => {
            expect(labelsOf(base)).toEqual([{ text: "hosting" }]);
        });

        it("adds the European and country labels, each with its flag", () => {
            expect(labelsOf({ ...base, europeanCountry: "NL" })).toEqual([
                { text: "hosting" },
                { text: "european", flag: "EU" },
                { text: "netherlands", flag: "NL" },
            ]);
        });
    });

    describe("groupByCountry", () => {
        const make = (title: string, europeanCountry?: TTool["europeanCountry"], stars?: TStars): TTool => ({
            title,
            url: `https://${title}.example`,
            description: "A description that is long enough.",
            pricing: { kind: "free" },
            category: "Hosting",
            labels: ["hosting"],
            europeanCountry,
            rating: stars && { stars, reason: "A reason that is long enough." },
        });

        it("groups European tools by country name and leaves out the rest", () => {
            const groups = groupByCountry([make("a", "GB"), make("b"), make("c", "DE"), make("d", "GB", 4)]);

            expect(groups.map(({ name, id, tools }) => [name, id, tools.map((tool) => tool.title)])).toEqual([
                ["Germany", "germany", ["c"]],
                ["United Kingdom", "united-kingdom", ["d", "a"]],
            ]);
        });
    });
});
