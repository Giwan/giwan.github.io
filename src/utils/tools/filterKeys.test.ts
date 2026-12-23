import { areShortcutsEnabled, filterFieldAction, isFilterShortcut } from "./filterKeys";
import type { KeyPress } from "./filterKeys";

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

describe("isFilterShortcut", () => {
    it("accepts a slash, also on layouts that need Shift for it", () => {
        expect(isFilterShortcut(press("/"), ready)).toBe(true);
        expect(isFilterShortcut(press("/", { shiftKey: true }), ready)).toBe(true);
    });

    it("stays out of the way while typing or when switched off", () => {
        expect(isFilterShortcut(press("/"), { ...ready, isTyping: true })).toBe(false);
        expect(isFilterShortcut(press("/"), { ...ready, shortcutsEnabled: false })).toBe(false);
    });

    it("leaves other keys and Ctrl + / (skip to main content) alone", () => {
        expect(isFilterShortcut(press("k"), ready)).toBe(false);
        expect(isFilterShortcut(press("/", { ctrlKey: true }), ready)).toBe(false);
        expect(isFilterShortcut(press("/", { metaKey: true }), ready)).toBe(false);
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

describe("filterFieldAction", () => {
    it("clears with Escape and moves to the results with Down or Enter", () => {
        expect(filterFieldAction(press("Escape"))).toBe("clear");
        expect(filterFieldAction(press("ArrowDown"))).toBe("go-to-results");
        expect(filterFieldAction(press("Enter"))).toBe("go-to-results");
    });

    it("leaves typing, Tab, modified keys, and text composition to the browser", () => {
        expect(filterFieldAction(press("a"))).toBeNull();
        expect(filterFieldAction(press("Tab"))).toBeNull();
        expect(filterFieldAction(press("ArrowDown", { shiftKey: true }))).toBeNull();
        expect(filterFieldAction(press("Enter", { isComposing: true }))).toBeNull();
    });
});
