import { areShortcutsEnabled, searchFieldAction, isSearchShortcut } from "./keys";
import type { KeyPress } from "./keys";

const press = (key: string, extra: Partial<KeyPress> = {}): KeyPress => ({
    key,
    metaKey: false,
    ctrlKey: false,
    altKey: false,
    shiftKey: false,
    isComposing: false,
    ...extra,
});

const ready = { isTyping: false, shortcutsEnabled: true };

describe("isSearchShortcut", () => {
    it("accepts a slash, also on layouts that need Shift for it", () => {
        expect(isSearchShortcut(press("/"), ready)).toBe(true);
        expect(isSearchShortcut(press("/", { shiftKey: true }), ready)).toBe(true);
    });

    it("stays out of the way while typing or when switched off", () => {
        expect(isSearchShortcut(press("/"), { ...ready, isTyping: true })).toBe(false);
        expect(isSearchShortcut(press("/"), { ...ready, shortcutsEnabled: false })).toBe(false);
    });

    it("leaves other keys and Ctrl + / (skip to main content) alone", () => {
        expect(isSearchShortcut(press("k"), ready)).toBe(false);
        expect(isSearchShortcut(press("/", { ctrlKey: true }), ready)).toBe(false);
        expect(isSearchShortcut(press("/", { metaKey: true }), ready)).toBe(false);
    });
});

describe("areShortcutsEnabled", () => {
    it("is off only when the visitor switched it off", () => {
        expect(areShortcutsEnabled('{"keyboardNavigation":false}')).toBe(false);
        expect(areShortcutsEnabled('{"keyboardNavigation":true}')).toBe(true);
        expect(areShortcutsEnabled("{}")).toBe(true);
        expect(areShortcutsEnabled(null)).toBe(true);
        expect(areShortcutsEnabled("not json")).toBe(true);
    });
});

describe("searchFieldAction", () => {
    it("clears with Escape and moves to the results with Down or Enter", () => {
        expect(searchFieldAction(press("Escape"))).toBe("clear");
        expect(searchFieldAction(press("ArrowDown"))).toBe("go-to-results");
        expect(searchFieldAction(press("Enter"))).toBe("go-to-results");
    });

    it("leaves typing, Tab, modified keys, and text composition to the browser", () => {
        expect(searchFieldAction(press("a"))).toBeNull();
        expect(searchFieldAction(press("Tab"))).toBeNull();
        expect(searchFieldAction(press("ArrowDown", { shiftKey: true }))).toBeNull();
        expect(searchFieldAction(press("Enter", { isComposing: true }))).toBeNull();
    });
});
