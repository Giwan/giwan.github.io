/**
 * PWA Article Navigation Scroll Handler
 * Handles scroll behavior for article navigation
 */

import { isBlogPage, restoreToScrollPosition } from "@/components/articleDataHandler.mjs";
import { ACCESSIBILITY_PREFERENCES_KEY, isReducedMotionEnabled } from "../utils/accessibilityPreferences";
import { areShortcutsEnabled } from "../utils/search/keys";
import { createKeyboardShortcuts } from "./keyboardShortcuts";
import { focusSearchField, isTypingIn } from "./searchShortcut";

export function initializeNavigationHandler(): void {
    // Override Astro's default scroll behavior for article navigation
    document.addEventListener("astro:after-swap", () => {
        // Check if we navigated to a blog article
        // Ensure we scroll to the very top of the shell (including header)
        if (isBlogPage()) restoreToScrollPosition(0, 50);
    });
}

const readPreferences = () => localStorage.getItem(ACCESSIBILITY_PREFERENCES_KEY);

const focusMainContent = () => {
    const main = document.getElementById("main-content");
    if (!main) return;
    main.focus();
    const reducedMotion = isReducedMotionEnabled(
        readPreferences(),
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
    main.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
};

/**
 * Every global shortcut is registered here, in one place. Preferences are read
 * on each keypress so the Keyboard Navigation switch takes effect immediately.
 */
export function initializeSearchShortcut(): void {
    document.addEventListener("keydown", createKeyboardShortcuts({
        isTyping: () => isTypingIn(document.activeElement),
        shortcutsEnabled: () => areShortcutsEnabled(readPreferences()),
        skipToMain: focusMainContent,
        back: () => window.history.back(),
        forward: () => window.history.forward(),
        search: () => {
            if (window.location.pathname.startsWith("/search") && focusSearchField(document)) return;
            window.location.assign("/search/");
        },
        focusSearch: () => { focusSearchField(document); },
    }));
}

// Auto-initialize when script loads
initializeNavigationHandler();
initializeSearchShortcut();
