export type LinkProblem = "no trailing slash" | "page does not exist";

export type BuiltPage = {
    /** URL path of the page, such as "/tools/". */
    path: string;
    html: string;
};

export type BrokenLink = {
    page: string;
    href: string;
    problem: LinkProblem;
};

const INERT_HTML = /<script\b[\s\S]*?<\/script>|<!--[\s\S]*?-->/gi;
const ANCHOR_HREF = /<a\b[^>]*?\shref=(?:"([^"]*)"|'([^']*)')/gi;

export const extractHrefs = (html: string): string[] =>
    [...html.replace(INERT_HTML, "").matchAll(ANCHOR_HREF)].map((match) =>
        (match[1] ?? match[2]).replace(/&amp;|&#38;/g, "&")
    );

const parseUrl = (href: string, base: string): URL | null => {
    try {
        return new URL(href, base);
    } catch {
        return null;
    }
};

/** The decoded path of a link within the site, or null for a link to elsewhere. */
export const toInternalPath = (href: string, pagePath: string, siteUrl: string): string | null => {
    const site = new URL(siteUrl);
    const url = parseUrl(href, new URL(pagePath, site).href);
    if (!url || url.origin !== site.origin) return null;
    try {
        return decodeURIComponent(url.pathname);
    } catch {
        return url.pathname;
    }
};

/** `files` holds the path of every built file, such as "/tools/index.html". */
export const findLinkProblem = (path: string, files: ReadonlySet<string>): LinkProblem | null => {
    if (path.endsWith("/")) return files.has(`${path}index.html`) ? null : "page does not exist";
    if (files.has(path)) return null;
    return files.has(`${path}/index.html`) ? "no trailing slash" : "page does not exist";
};

export const findBrokenLinks = (
    pages: readonly BuiltPage[],
    files: ReadonlySet<string>,
    siteUrl: string
): BrokenLink[] =>
    pages.flatMap((page) =>
        [...new Set(extractHrefs(page.html))].flatMap((href) => {
            const path = toInternalPath(href, page.path, siteUrl);
            const problem = path === null ? null : findLinkProblem(path, files);
            return problem ? [{ page: page.path, href, problem }] : [];
        })
    );

/** One line per link and problem, because a footer link is broken on every page. */
export const formatBrokenLinks = (links: readonly BrokenLink[]): string => {
    const pagesByLink = new Map<string, string[]>();
    for (const { href, problem, page } of links) {
        const key = `${href} (${problem})`;
        pagesByLink.set(key, [...(pagesByLink.get(key) ?? []), page]);
    }
    return [...pagesByLink]
        .map(([link, [first, ...others]]) =>
            `  ${link} on ${first}${others.length > 0 ? ` and ${others.length} more` : ""}`
        )
        .join("\n");
};
