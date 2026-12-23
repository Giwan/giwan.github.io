/**
 * PWA Article Navigation Scroll Handler
 * Handles scroll behavior for article navigation
 */

import { isBlogPage, restoreToScrollPosition } from "@/components/articleDataHandler.mjs";
import { createSearchShortcut, focusSearchField } from "./searchShortcut";

export function initializeNavigationHandler(): void {
    // Override Astro's default scroll behavior for article navigation
    document.addEventListener("astro:after-swap", () => {
        // Check if we navigated to a blog article
        // Ensure we scroll to the very top of the shell (including header)
        if (isBlogPage()) restoreToScrollPosition(0, 50);
    });
}

/**
 * Cmd/Ctrl + K jumps to the article search, as advertised in the header.
 * "/" focuses the search field of the current page.
 */
export function initializeSearchShortcut(): void {
    document.addEventListener("keydown", (event: KeyboardEvent) => {
        if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== "k") return;
        event.preventDefault();
        if (window.location.pathname.startsWith("/search") && focusSearchField(document)) return;
        window.location.assign("/search/");
    });
    document.addEventListener(
        "keydown",
        createSearchShortcut({
            root: document,
            readPreferences: () => localStorage.getItem("accessibility-preferences"),
        })
    );
}

// Auto-initialize when script loads
initializeNavigationHandler();
initializeSearchShortcut();