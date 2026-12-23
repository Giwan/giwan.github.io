import { describePostSearch, searchPosts } from "../search.helper";

const docker = { id: "docker", date: "2018-11-22", title: "React served by Express running in Docker" };
const cafe = { id: "cafe", date: "2020-01-01", title: "Café tests" };
const posts = [docker, cafe];

describe("searchPosts", () => {
    it("finds titles with every word, in any order and without accents", () => {
        expect(searchPosts(posts, "docker react")).toEqual({ posts: [docker], isPartial: false });
        expect(searchPosts(posts, "cafe")).toEqual({ posts: [cafe], isPartial: false });
    });

    it("falls back to titles with some of the words, and says so", () => {
        const search = searchPosts(posts, "react jsp");
        expect(search).toEqual({ posts: [docker], isPartial: true });
        expect(describePostSearch(search, 2, "react jsp")).toBe(
            "No article matches every word. Showing 1 of 2 articles."
        );
    });

    it("finds nothing for an unknown word or a blank query", () => {
        const search = searchPosts(posts, "random");
        expect(search.posts).toEqual([]);
        expect(describePostSearch(search, 2, "random")).toBe('No articles found for "random".');
        expect(searchPosts(posts, " ").posts).toEqual([]);
    });
});
