import { createSearchShortcut } from "./searchShortcut";

const press = (target: EventTarget) => {
    const event = new KeyboardEvent("keydown", { key: "/", bubbles: true, cancelable: true });
    target.dispatchEvent(event);
    return event;
};

describe("the / shortcut", () => {
    const readPreferences = jest.fn<string | null, []>(() => null);
    const shortcut = createSearchShortcut({ root: document, readPreferences });
    const render = () => {
        document.body.innerHTML = '<input data-search-field /><a href="/result">Result</a>';
        const link = document.querySelector("a") as HTMLAnchorElement;
        link.focus();
        return { link, input: document.querySelector("input") as HTMLInputElement };
    };

    beforeEach(() => {
        readPreferences.mockReturnValue(null);
        document.addEventListener("keydown", shortcut);
    });
    afterEach(() => document.removeEventListener("keydown", shortcut));

    it("returns from a result to the field", () => {
        const { link, input } = render();
        expect(press(link).defaultPrevented).toBe(true);
        expect(document.activeElement).toBe(input);
    });

    it("lets a visitor type a slash in the field", () => {
        const { input } = render();
        input.focus();
        input.value = "ci";
        expect(press(input).defaultPrevented).toBe(false);
    });

    it("does not type a slash into the field when it is focused and empty", () => {
        const { input } = render();
        input.focus();
        expect(press(input).defaultPrevented).toBe(true);
        expect(document.activeElement).toBe(input);
    });

    it("does nothing when the visitor switched shortcuts off", () => {
        readPreferences.mockReturnValue('{"keyboardNavigation":false}');
        const { link } = render();
        expect(press(link).defaultPrevented).toBe(false);
        expect(document.activeElement).toBe(link);
    });

    it("does nothing on a page without a visible search field", () => {
        document.body.innerHTML = "<div hidden><input data-search-field /></div>";
        expect(press(document.body).defaultPrevented).toBe(false);
    });
});
