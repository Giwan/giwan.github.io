import type { TTool } from "../../types/tools.d";
import { categoriesOf, formatPrice } from "./domain";

const normalize = (text: string): string =>
    text
        .normalize("NFD")
        .replace(/\p{Diacritic}/gu, "")
        .toLowerCase();

export const toSearchText = (tool: TTool): string =>
    normalize(
        [
            tool.title,
            tool.description,
            ...categoriesOf(tool),
            ...tool.labels,
            formatPrice(tool.pricing),
        ].join(" ")
    );

/** Matches when every word of the query appears somewhere in the text. */
export const matchesQuery = (searchText: string, query: string): boolean =>
    normalize(query)
        .split(/\s+/)
        .filter(Boolean)
        .every((word) => searchText.includes(word));

export const describeMatches = (matches: number, total: number, query: string): string => {
    if (query.trim() === "") return "";
    if (matches === 0) return `No tools match "${query.trim()}". Try a shorter word.`;
    return `Showing ${matches} of ${total} tools.`;
};
