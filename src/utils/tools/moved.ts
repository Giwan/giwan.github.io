/**
 * Suffixes under which every subdomain belongs to a different owner, so
 * `a.github.io` and `b.github.io` are separate sites.
 */
const SHARED_SUFFIXES = new Set([
    "co.uk",
    "com.au",
    "co.jp",
    "github.io",
    "gitlab.io",
    "netlify.app",
    "pages.dev",
    "vercel.app",
    "web.app",
]);

const siteOf = (hostname: string): string => {
    const labels = hostname.toLowerCase().split(".");
    const size = SHARED_SUFFIXES.has(labels.slice(-2).join(".")) ? 3 : 2;
    return labels.slice(-size).join(".");
};

const normalizePath = (pathname: string): string => pathname.replace(/\/+$/, "").toLowerCase();

/**
 * Tells whether a redirect points at a renamed or retired product.
 *
 * A different site always counts. Within one site, only a changed path of a
 * specific page counts: home pages often redirect to a locale or login page.
 */
export const hasMoved = (listedUrl: string, finalUrl: string): boolean => {
    const listed = new URL(listedUrl);
    const final = new URL(finalUrl);
    if (siteOf(listed.hostname) !== siteOf(final.hostname)) return true;

    const listedPath = normalizePath(listed.pathname);
    return listedPath !== "" && listedPath !== normalizePath(final.pathname);
};
