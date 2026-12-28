import { cycleFocus, isFocusableControl, FOCUSABLE_SELECTOR } from "./focusCycle";

const element = (tag = "button", attributes: Record<string, string> = {}) => {
    const node = document.createElement(tag);
    for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
    document.body.appendChild(node);
    return node;
};

describe("focusCycle", () => {
    afterEach(() => document.body.replaceChildren());

    it("exposes a selector that matches native controls and excludes negative tabindex", () => {
        const link = element("a", { href: "/about/" });
        const button = element("button");
        const heading = element("h2", { tabindex: "-1" });
        const container = element("div");
        container.append(link, button, heading);

        expect([...container.querySelectorAll(FOCUSABLE_SELECTOR)]).toEqual([link, button]);
        expect(isFocusableControl(link)).toBe(true);
        expect(isFocusableControl(heading)).toBe(false);
    });

    it("wraps from the last control to the first on Tab", () => {
        const first = element();
        const last = element();
        expect(cycleFocus([first, last], last, false)).toBe(first);
    });

    it("wraps from the first control to the last on Shift+Tab", () => {
        const first = element();
        const last = element();
        expect(cycleFocus([first, last], first, true)).toBe(last);
    });

    it("returns null when nothing is focusable", () => {
        expect(cycleFocus([], null, false)).toBeNull();
    });

    it("returns the next control when focus is outside the group", () => {
        const first = element();
        const outside = element();
        expect(cycleFocus([first], outside, false)).toBe(first);
    });
});
