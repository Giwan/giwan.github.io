export const readQuery = (href: string): string => new URL(href).searchParams.get("q") ?? "";

export const withQuery = (href: string, query: string): string => {
    const url = new URL(href);
    if (query.trim()) url.searchParams.set("q", query.trim());
    else url.searchParams.delete("q");
    return url.href;
};

export type QueryUrlDependencies = {
    getHref: () => string;
    replaceHref: (href: string) => void;
};

export type QueryUrl = {
    read: () => string;
    write: (query: string) => void;
};

/** Keeps the search query in the page URL, so a search can be shared or reloaded. */
export const createQueryUrl = ({ getHref, replaceHref }: QueryUrlDependencies): QueryUrl => ({
    read: () => readQuery(getHref()),
    write: (query) => replaceHref(withQuery(getHref(), query)),
});

export const browserQueryUrl = createQueryUrl({
    getHref: () => window.location.href,
    // Astro's router stores its scroll position in history.state, so keep it.
    replaceHref: (href) => window.history.replaceState(window.history.state, "", href),
});
