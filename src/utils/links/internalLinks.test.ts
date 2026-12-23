import { extractHrefs, findBrokenLinks, formatBrokenLinks } from "./internalLinks";

const SITE = "https://site.example";
const files = new Set(["/index.html", "/search/index.html", "/tag/clean code/index.html", "/rss.xml"]);
const check = (href: string, path = "/") =>
    findBrokenLinks([{ path, html: `<a class="x" href="${href}">Link</a>` }], files, SITE).map(
        ({ problem }) => problem
    );

describe("internal links in the built site", () => {
    it.each(["/", "/search/", "/search/?q=a&amp;b=c#top", "/tag/clean code/", "/tag/clean%20code/", "/rss.xml", "#footer"])(
        "accepts %s",
        (href) => expect(check(href)).toEqual([])
    );

    it.each(["/search", "/search?q=react", "/search#top", `${SITE}/search`])(
        "rejects %s, because it has no trailing slash",
        (href) => expect(check(href)).toEqual(["no trailing slash"])
    );

    it.each(["/tag/react/", "/tag/react", "/Search/", "/missing.xml"])(
        "rejects %s, because the page does not exist",
        (href) => expect(check(href)).toEqual(["page does not exist"])
    );

    it("resolves relative links from the page they are on", () => {
        expect(check("../search/", "/about/")).toEqual([]);
        expect(check("search/", "/about/")).toEqual(["page does not exist"]);
    });

    it("ignores other sites, mail links, scripts, and comments", () => {
        expect(check("https://other.example/search")).toEqual([]);
        expect(check("//other.example/search")).toEqual([]);
        expect(check("mailto:me@site.example")).toEqual([]);
        expect(extractHrefs(`<script>'<a href="/a">'</script><!-- <a href="/b"> --><a href='/c/'>`)).toEqual(["/c/"]);
    });

    it("reports a link that repeats across pages once, with the number of pages", () => {
        const html = '<a href="/search">Search</a>';
        const pages = ["/", "/about/", "/tools/"].map((path) => ({ path, html }));
        expect(formatBrokenLinks(findBrokenLinks(pages, files, SITE))).toBe(
            "  /search (no trailing slash) on / and 2 more"
        );
    });
});
