import { describeMatches, matchesQuery, normalize, toWords } from "../../utils/search/match";

export type Post = {
    id: string;
    date?: string;
    title: string;
};

export type PostSearch = {
    posts: Post[];
    /** True when no title has every word, so the posts match only some of them. */
    isPartial: boolean;
};

export const searchPosts = (posts: readonly Post[], query: string): PostSearch => {
    const words = toWords(query);
    if (words.length === 0) return { posts: [], isPartial: false };

    const complete = posts.filter((post) => matchesQuery(normalize(post.title), query));
    if (complete.length > 0) return { posts: complete, isPartial: false };

    const partial = posts.filter((post) => words.some((word) => normalize(post.title).includes(word)));
    return { posts: partial, isPartial: partial.length > 0 };
};

export const describePostSearch = (search: PostSearch, total: number, query: string): string => {
    const summary = describeMatches({ matches: search.posts.length, total, query, noun: "articles" });
    return search.isPartial ? `No article matches every word. ${summary}` : summary;
};
