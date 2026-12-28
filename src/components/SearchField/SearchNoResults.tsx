import React from "react";
import type { SearchNoun } from "../../utils/search/match";

type TProps = {
    noun: SearchNoun;
    query?: string;
    hidden?: boolean;
    onClear?: () => void;
};

/** Appears right below the search field when nothing matches. The search status announces it. */
const SearchNoResults = ({ noun, query = "", hidden = false, onClear }: TProps) => (
    <div
        className="mt-4 max-w-3xl border border-t-4 border-border border-t-editorial px-6 py-12 text-center"
        hidden={hidden}
        data-search-no-results
    >
        <h2 className="mb-2 break-words text-2xl font-black text-foreground">
            No {noun} found for “<span data-search-no-results-query>{query}</span>”
        </h2>
        <p className="mb-6 text-muted-foreground">Check the spelling, or try fewer or shorter words.</p>
        <button
            type="button"
            onClick={onClear}
            className="focus-editorial inline-flex h-11 items-center rounded-none border border-control-border px-4 text-sm font-medium text-foreground transition-colors hover:border-editorial hover:text-editorial"
            data-search-clear
        >
            Clear search
        </button>
    </div>
);

export default SearchNoResults;
