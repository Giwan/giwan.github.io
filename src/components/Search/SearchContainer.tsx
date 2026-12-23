import React, { useEffect, useRef } from "react";
import type { KeyboardEvent } from "react";
import { posts } from "@/cache/searchData";
import useQueryParams from "../../hooks/useQueryParams";
import { searchFieldAction } from "../../utils/search/keys";
import SearchField from "../SearchField/SearchField";
import { describePostSearch, searchPosts } from "./search.helper";
import SearchResults from "./SearchResults";

const SearchHeader = () => (
    <header className="mb-10 text-center">
        <h1 className="mb-3 font-serif text-4xl font-bold text-foreground md:text-5xl">Search</h1>
        <p className="font-serif text-lg text-muted-foreground">Find articles in the archive</p>
    </header>
);

const SearchContainer = () => {
    const [query, setQuery] = useQueryParams();
    const inputRef = useRef<HTMLInputElement>(null);
    const resultsRef = useRef<HTMLElement>(null);
    const search = searchPosts(posts, query);

    // Searching is the only purpose of this page, so typing can start right away.
    useEffect(() => inputRef.current?.focus(), []);

    const clear = () => {
        setQuery("");
        inputRef.current?.focus();
    };

    const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
        const action = searchFieldAction(event.nativeEvent);
        if (!action) return;
        event.preventDefault();
        if (action === "clear") clear();
        else resultsRef.current?.querySelector<HTMLElement>("a[href]")?.focus();
    };

    return (
        <div className="group/search mx-auto max-w-3xl py-4">
            <SearchHeader />
            <search className="mb-6 block">
                <SearchField
                    id="article-search"
                    label="Search articles by title"
                    ref={inputRef}
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    onKeyDown={handleKeyDown}
                    status={describePostSearch(search, posts.length, query)}
                />
            </search>
            <section className="min-h-[200px]" aria-label="Search results" ref={resultsRef}>
                <SearchResults query={query.trim()} posts={search.posts} onClear={clear} />
            </section>
        </div>
    );
};

export default SearchContainer;
