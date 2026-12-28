import { createKeyboardShortcuts, shortcutAction } from "./keyboardShortcuts";
import type { PressContext } from "./keyboardShortcuts";

const pressOf = (overrides: Partial<KeyboardEvent> = {}): KeyboardEvent =>
    ({
        key: "/",
        ctrlKey: false,
        metaKey: false,
        altKey: false,
        shiftKey: false,
        isComposing: false,
        preventDefault: jest.fn(),
        ...overrides,
    }) as unknown as KeyboardEvent;

describe("shortcutAction", () => {
    const allowed: PressContext = { isTyping: false, shortcutsEnabled: true };

    it.each([
        [{ key: "/", ...allowed }, "focus-search"],
        [{ key: "k", ctrlKey: true, ...allowed }, "search"],
        [{ key: "K", metaKey: true, ...allowed }, "search"],
        [{ key: "/", ctrlKey: true, ...allowed }, "skip-to-main"],
        [{ key: "ArrowLeft", altKey: true, ...allowed }, "back"],
        [{ key: "ArrowRight", altKey: true, ...allowed }, "forward"],
    ])("maps %j to %s", (event, expected) => {
        expect(shortcutAction(pressOf(event as Partial<KeyboardEvent>), allowed)).toBe(expected);
    });

    it("disables single-key and modifier navigation shortcuts when the switch is off", () => {
        const disabled: PressContext = { isTyping: false, shortcutsEnabled: false };
        expect(shortcutAction(pressOf({ key: "/" }), disabled)).toBeNull();
        expect(shortcutAction(pressOf({ key: "/", ctrlKey: true }), disabled)).toBeNull();
        expect(shortcutAction(pressOf({ key: "ArrowLeft", altKey: true }), disabled)).toBeNull();
        expect(shortcutAction(pressOf({ key: "k", ctrlKey: true }), disabled)).toBe("search");
    });

    it("never hijacks editing keys while the visitor is typing", () => {
        const typing: PressContext = { isTyping: true, shortcutsEnabled: true };
        expect(shortcutAction(pressOf({ key: "/" }), typing)).toBeNull();
        expect(shortcutAction(pressOf({ key: "/", ctrlKey: true }), typing)).toBeNull();
        expect(shortcutAction(pressOf({ key: "ArrowLeft", altKey: true }), typing)).toBeNull();
    });
});

describe("createKeyboardShortcuts", () => {
    it("reads preferences on every keypress so toggles take effect immediately", () => {
        const actions = {
            skipToMain: jest.fn(),
            search: jest.fn(),
            focusSearch: jest.fn(),
            back: jest.fn(),
            forward: jest.fn(),
        };
        let enabled = true;
        const handler = createKeyboardShortcuts({
            isTyping: () => false,
            shortcutsEnabled: () => enabled,
            ...actions,
        });

        handler(pressOf({ key: "/" }));
        expect(actions.focusSearch).toHaveBeenCalledTimes(1);

        enabled = false;
        handler(pressOf({ key: "/" }));
        expect(actions.focusSearch).toHaveBeenCalledTimes(1);

        enabled = true;
        handler(pressOf({ key: "/" }));
        expect(actions.focusSearch).toHaveBeenCalledTimes(2);
    });

    it("calls the matching action and marks the event handled", () => {
        const actions = {
            skipToMain: jest.fn(),
            search: jest.fn(),
            focusSearch: jest.fn(),
            back: jest.fn(),
            forward: jest.fn(),
        };
        const handler = createKeyboardShortcuts({
            isTyping: () => false,
            shortcutsEnabled: () => true,
            ...actions,
        });

        const event = pressOf({ key: "k", metaKey: true });
        handler(event);
        expect(actions.search).toHaveBeenCalledTimes(1);
        expect(event.preventDefault).toHaveBeenCalledTimes(1);
    });
});
