import { areShortcutsEnabled, isSearchShortcut } from "../utils/search/keys";

export type SearchShortcutDependencies = {
    root: ParentNode;
    readPreferences: () => string | null;
};

/** An empty search field does not count, so "/" never ends up as the first character. */
export const isTypingIn = (target: EventTarget | null): boolean =>
    target instanceof HTMLElement &&
    !(target.matches("[data-search-field]") && (target as HTMLInputElement).value === "") &&
    (target.isContentEditable || target.matches("input, textarea, select"));

/** Focuses the search field of the page. Returns false on pages without one. */
export const focusSearchField = (root: ParentNode): boolean => {
    const input = root.querySelector<HTMLInputElement>("[data-search-field]");
    if (!input || input.closest("[hidden]")) return false;
    input.focus();
    input.select();
    return true;
};

/**
 * Handles "/" on every page with a search field. Register it once per document:
 * it looks the field up on each press, so it survives page swaps.
 */
export const createSearchShortcut = ({ root, readPreferences }: SearchShortcutDependencies) => (
    event: KeyboardEvent
): void => {
    const context = {
        isTyping: isTypingIn(event.target),
        shortcutsEnabled: areShortcutsEnabled(readPreferences()),
    };
    if (isSearchShortcut(event, context) && focusSearchField(root)) event.preventDefault();
};
