import { matchesQuery } from "../search/match";
import { toSearchText } from "./filter";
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
});
