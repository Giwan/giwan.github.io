/** Lower case without accents, so "cafe" finds "Café". */
export const normalize = (text: string): string =>
    text
        .normalize("NFD")
        .replace(/\p{Diacritic}/gu, "")
        .toLowerCase();

export const toWords = (query: string): string[] => normalize(query).split(/\s+/).filter(Boolean);

/** Matches when every word of the query appears somewhere in the normalized text. */
export const matchesQuery = (searchText: string, query: string): boolean =>
    toWords(query).every((word) => searchText.includes(word));

export type SearchNoun = "tools" | "articles";

export type MatchSummary = {
    matches: number;
    total: number;
    query: string;
    noun: SearchNoun;
};

export const describeMatches = ({ matches, total, query, noun }: MatchSummary): string => {
    if (query.trim() === "") return "";
    if (matches === 0) return `No ${noun} found for "${query.trim()}".`;
    return `Showing ${matches} of ${total} ${noun}.`;
};
