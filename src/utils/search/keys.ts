export type KeyPress = Pick<
    KeyboardEvent,
    "key" | "metaKey" | "ctrlKey" | "altKey" | "shiftKey" | "isComposing"
>;

export type SearchFieldAction = "clear" | "go-to-results";

export type ShortcutContext = {
    isTyping: boolean;
    shortcutsEnabled: boolean;
};

/**
 * "/" moves focus to the search field from anywhere on the page, except while typing.
 * Visitors can switch it off, because speech input can trigger single-key
 * shortcuts by accident (WCAG 2.1.4). Shift is allowed because some keyboard
 * layouts need it to type a slash.
 */
export const isSearchShortcut = (
    { key, metaKey, ctrlKey, altKey, isComposing }: KeyPress,
    { isTyping, shortcutsEnabled }: ShortcutContext
): boolean =>
    key === "/" &&
    !(metaKey || ctrlKey || altKey || isComposing) &&
    !isTyping &&
    shortcutsEnabled;

/** Reads the Keyboard Navigation switch from the stored accessibility preferences. */
export const areShortcutsEnabled = (storedPreferences: string | null): boolean => {
    if (!storedPreferences) return true;
    try {
        const preferences: unknown = JSON.parse(storedPreferences);
        return !(
            typeof preferences === "object" &&
            preferences !== null &&
            "keyboardNavigation" in preferences &&
            preferences.keyboardNavigation === false
        );
    } catch {
        return true;
    }
};

/** What a key does while the search field has focus. Null leaves it to the browser. */
export const searchFieldAction = (press: KeyPress): SearchFieldAction | null => {
    const { key, metaKey, ctrlKey, altKey, shiftKey, isComposing } = press;
    if (isComposing || metaKey || ctrlKey || altKey || shiftKey) return null;
    if (key === "Escape") return "clear";
    if (key === "ArrowDown" || key === "Enter") return "go-to-results";
    return null;
};
