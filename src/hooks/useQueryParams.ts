import { useEffect, useState } from "react";
import { browserQueryUrl } from "../utils/search/queryUrl";

/** The search query as state, kept in the `q` parameter of the page URL. */
function useQueryParams() {
    const [query, setQuery] = useState("");

    // The URL is unknown while the page is prerendered, so read it after mounting.
    useEffect(() => {
        const readUrl = () => setQuery(browserQueryUrl.read());
        readUrl();
        window.addEventListener("popstate", readUrl);
        return () => window.removeEventListener("popstate", readUrl);
    }, []);

    const updateQuery = (value: string) => {
        setQuery(value);
        browserQueryUrl.write(value);
    };

    return [query, updateQuery] as const;
}

export default useQueryParams;
