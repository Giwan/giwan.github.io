import { createQueryUrl, readQuery, withQuery } from "./queryUrl";

describe("search query in the URL", () => {
    it("reads the query, or nothing when there is none", () => {
        expect(readQuery("https://site.example/tools/?q=free%20plan")).toBe("free plan");
        expect(readQuery("https://site.example/tools/")).toBe("");
    });

    it("sets and removes the query without touching the rest of the URL", () => {
        const href = "https://site.example/tools/?ref=rss#list";
        const searched = withQuery(href, " c++ & go ");
        expect(readQuery(searched)).toBe("c++ & go");
        expect(searched).toContain("ref=rss");
        expect(withQuery(searched, "  ")).toBe(href);
    });

    it("writes through the injected history", () => {
        const replaced: string[] = [];
        const url = createQueryUrl({
            getHref: () => "https://site.example/search/",
            replaceHref: (href) => replaced.push(href),
        });
        url.write("react");
        expect(replaced).toEqual(["https://site.example/search/?q=react"]);
    });
});
