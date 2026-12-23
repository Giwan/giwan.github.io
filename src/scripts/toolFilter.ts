import { searchFieldAction } from "../utils/search/keys";
import { describeMatches, matchesQuery } from "../utils/search/match";
import type { QueryUrl } from "../utils/search/queryUrl";

export type FilterItem = {
    text: string;
    setVisible: (visible: boolean) => void;
    focus: () => void;
};

export type ToolFilterDependencies = {
    items: readonly FilterItem[];
    setStatus: (message: string) => void;
    /** Receives the query when nothing matches it, and null otherwise. */
    setUnmatchedQuery: (query: string | null) => void;
};

export const createToolFilter = ({ items, setStatus, setUnmatchedQuery }: ToolFilterDependencies) => ({
    apply: (query: string): void => {
        const visible = items.map((item) => matchesQuery(item.text, query));
        const matches = visible.filter(Boolean).length;
        items.forEach((item, index) => item.setVisible(visible[index]));
        setStatus(describeMatches({ matches, total: items.length, query, noun: "tools" }));
        setUnmatchedQuery(matches === 0 ? query.trim() : null);
    },
    focusFirstMatch: (query: string): void => {
        items.find((item) => matchesQuery(item.text, query))?.focus();
    },
});

const toFilterItem = (card: HTMLElement): FilterItem => ({
    text: card.dataset.toolSearch ?? "",
    setVisible: (visible) => {
        card.hidden = !visible;
    },
    focus: () => card.querySelector<HTMLElement>("a[href]")?.focus(),
});

/** Wires the filter to the page. Does nothing on pages without the filter. */
export const initToolFilter = (root: ParentNode, queryUrl: QueryUrl): void => {
    const container = root.querySelector<HTMLElement>("[data-tool-filter]");
    const input = container?.querySelector<HTMLInputElement>("[data-search-field]");
    const status = container?.querySelector<HTMLElement>("[data-search-status]");
    const noResults = root.querySelector<HTMLElement>("[data-search-no-results]");
    const unmatched = noResults?.querySelector<HTMLElement>("[data-search-no-results-query]");
    if (!container || !input || !status || !noResults || !unmatched) return;

    const filter = createToolFilter({
        items: [...root.querySelectorAll<HTMLElement>("[data-tool-search]")].map(toFilterItem),
        setStatus: (message) => {
            status.textContent = message;
        },
        setUnmatchedQuery: (query) => {
            noResults.hidden = query === null;
            unmatched.textContent = query ?? "";
        },
    });
    const search = (query: string): void => {
        filter.apply(query);
        queryUrl.write(query);
    };
    const clear = (): void => {
        input.value = "";
        search("");
        input.focus();
    };

    input.addEventListener("input", () => search(input.value));
    input.addEventListener("keydown", (event) => {
        const action = searchFieldAction(event);
        if (!action) return;
        event.preventDefault();
        if (action === "clear") clear();
        else filter.focusFirstMatch(input.value);
    });
    noResults.querySelector("[data-search-clear]")?.addEventListener("click", clear);

    // The query comes from a shared link, or the browser restored it on return.
    input.value = queryUrl.read() || input.value;
    container.hidden = false;
    if (input.value) filter.apply(input.value);
};
