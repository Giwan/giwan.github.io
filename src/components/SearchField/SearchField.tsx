import React from "react";
import type { ComponentProps } from "react";
import SearchKeyHints from "./SearchKeyHints";

type TProps = Omit<ComponentProps<"input">, "id" | "type" | "className"> & {
    id: string;
    label: string;
    /** Result summary, announced to screen readers when it changes. */
    status?: string;
};

const SearchIcon = () => (
    <svg
        xmlns="http://www.w3.org/2000/svg"
        className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        aria-hidden="true"
    >
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
    </svg>
);

/**
 * The search field of every search on the site. Renders without client-side React
 * too. Inside a `group/search` element, the "not found" panel replaces the visible
 * status, which stays available to screen readers.
 */
const SearchField = ({ id, label, status = "", ...inputProps }: TProps) => (
    <div className="w-full max-w-3xl">
        <label htmlFor={id} className="mb-2 block text-sm text-muted-foreground">{label}</label>
        <div className="relative">
            <SearchIcon />
            <input
                {...inputProps}
                id={id}
                type="search"
                autoComplete="off"
                spellCheck={false}
                aria-describedby={`${id}-keys`}
                aria-keyshortcuts="/"
                data-search-field
                className="focus-editorial h-14 w-full rounded-none border border-control-border bg-background pl-12 pr-4 text-lg text-foreground"
            />
        </div>
        <SearchKeyHints id={`${id}-keys`} />
        <p
            className="mt-2 min-h-6 text-sm text-foreground group-has-[[data-search-no-results]:not([hidden])]/search:sr-only"
            role="status"
            data-search-status
        >
            {status}
        </p>
    </div>
);

export default SearchField;
