import type { KeyPress } from "../utils/search/keys";

export type PressContext = {
    isTyping: boolean;
    shortcutsEnabled: boolean;
};

export type ShortcutAction =
    | "skip-to-main"
    | "back"
    | "forward"
    | "search"
    | "focus-search";

export type ShortcutActions = {
    skipToMain: () => void;
    back: () => void;
    forward: () => void;
    search: () => void;
    focusSearch: () => void;
};

export type ShortcutDependencies = ShortcutActions & {
    isTyping: () => boolean;
    shortcutsEnabled: () => boolean;
};

/** Pure decision for every global shortcut, including the typing and switch guards. */
export const shortcutAction = (
    { key, ctrlKey, metaKey, altKey, isComposing }: KeyPress,
    { isTyping, shortcutsEnabled }: PressContext
): ShortcutAction | null => {
    if (isComposing) return null;

    const modifier = ctrlKey || metaKey;
    if (modifier && key.toLowerCase() === "k") return "search";

    if (isTyping || !shortcutsEnabled) return null;

    if (modifier && key === "/") return "skip-to-main";
    if (altKey && !modifier && key === "ArrowLeft") return "back";
    if (altKey && !modifier && key === "ArrowRight") return "forward";
    if (!modifier && !altKey && key === "/") return "focus-search";

    return null;
};

/** One handler for every global shortcut; reads preferences on each keypress. */
export const createKeyboardShortcuts = ({
    isTyping,
    shortcutsEnabled,
    ...actions
}: ShortcutDependencies) => {
    const routeByShortcut: Record<ShortcutAction, () => void> = {
        "skip-to-main": actions.skipToMain,
        back: actions.back,
        forward: actions.forward,
        search: actions.search,
        "focus-search": actions.focusSearch,
    };

    return function handleGlobalShortcut(event: KeyboardEvent): void {
        const action = shortcutAction(event, {
            isTyping: isTyping(),
            shortcutsEnabled: shortcutsEnabled(),
        });
        if (!action) return;
        event.preventDefault();
        routeByShortcut[action]();
    };
};
