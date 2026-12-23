import React from "react";
import SearchNoResults from "../SearchField/SearchNoResults";
import type { Post } from "./search.helper";
import SearchResultItem from "./SearchResultItem";

type TProps = {
    query: string;
    posts: readonly Post[];
    onClear: () => void;
};

const SearchResults = ({ query, posts, onClear }: TProps) => {
    if (!query) return null;
    if (posts.length === 0) return <SearchNoResults noun="articles" query={query} onClear={onClear} />;

    return (
        <ul className="space-y-4">
            {posts.map((post) => (
                <SearchResultItem key={post.id} post={post} />
            ))}
        </ul>
    );
};

export default SearchResults;
