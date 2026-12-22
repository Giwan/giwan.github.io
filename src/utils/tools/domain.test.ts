import {
    describePricing,
    formatAriaLabel,
    formatPrice,
    isFreeTool,
    slugFromUrl,
    sortByRating,
} from "./domain";
import type { TTool } from "../../types/tools.d";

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
            expect(isFreeTool({ kind: "free" })).toBe(true);
            expect(formatPrice({ kind: "free" })).toBe("Free");
            expect(describePricing({ kind: "free" })).toBe("Free tool.");
        });

        it.each([
            [{ kind: "paid", amount: 10, currency: "USD" } as const, "USD 10"],
            [{ kind: "paid", amount: 9.99, currency: "EUR" } as const, "EUR 9.99"],
            [{ kind: "paid", amount: 30, currency: "GBP" } as const, "GBP 30"],
        ])("formats paid pricing with a currency code and space", (pricing, expected) => {
            expect(isFreeTool(pricing)).toBe(false);
            expect(formatPrice(pricing)).toBe(expected);
            expect(describePricing(pricing)).toBe(`Pricing starts at ${expected}.`);
        });
    });

    it("puts top rated tools first, unrated last, and keeps ties in order", () => {
        const make = (title: string, rating?: TTool["rating"]): TTool => ({
            title,
            url: `https://${title}.example/`,
            description: "A tool.",
            pricing: { kind: "free" },
            category: "Developer",
            labels: [],
            rating,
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
            category: "IDE & Agents",
            labels: ["ai-powered"],
        };

        expect(formatAriaLabel(tool)).toBe(
            "Visit GitHub Copilot. AI code completion. Pricing starts at USD 10."
        );
        expect(formatAriaLabel({ ...tool, rating: 4 })).toBe(
            "Visit GitHub Copilot. AI code completion. Pricing starts at USD 10. Rated 4 out of 5 stars."
        );
    });
});
