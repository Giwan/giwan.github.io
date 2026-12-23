import { createFilterShortcut, initToolFilter } from "./toolFilter";

const renderPage = (value = "") => {
    document.body.innerHTML = `
        <div data-tool-filter hidden>
            <input type="search" value="${value}" />
            <p data-tool-filter-status></p>
        </div>
        <div data-tool-search="aider terminal"><a href="/aider">Aider</a></div>
        <div data-tool-search="figma design"><a href="/figma">Figma</a></div>`;
    initToolFilter(document);
    return {
        input: document.querySelector("input") as HTMLInputElement,
        visible: () =>
            [...document.querySelectorAll<HTMLElement>("[data-tool-search]")]
                .filter((card) => !card.hidden)
                .map((card) => card.textContent),
        status: () => document.querySelector("[data-tool-filter-status]")?.textContent,
    };
};

const type = (input: HTMLInputElement, value: string) => {
    input.value = value;
    input.dispatchEvent(new Event("input"));
};

const pressKey = (target: EventTarget, key: string, init: KeyboardEventInit = {}) => {
    const event = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true, ...init });
    target.dispatchEvent(event);
    return event;
};

describe("tool filter with a keyboard", () => {
    it.each(["ArrowDown", "Enter"])("%s moves focus to the first visible result", (key) => {
        const { input } = renderPage();
        input.focus();
        type(input, "design");
        pressKey(input, key);
        expect(document.activeElement?.textContent).toBe("Figma");
    });

    it("keeps focus in the field when nothing matches", () => {
        const { input } = renderPage();
        input.focus();
        type(input, "nothing");
        pressKey(input, "ArrowDown");
        expect(document.activeElement).toBe(input);
    });

    it("clears the query with Escape and keeps focus in the field", () => {
        const page = renderPage();
        page.input.focus();
        type(page.input, "design");
        pressKey(page.input, "Escape");
        expect(page.input.value).toBe("");
        expect(page.visible()).toEqual(["Aider", "Figma"]);
        expect(document.activeElement).toBe(page.input);
    });

    describe("the / shortcut", () => {
        const readPreferences = jest.fn<string | null, []>(() => null);
        const shortcut = createFilterShortcut({ root: document, readPreferences });

        beforeEach(() => {
            readPreferences.mockReturnValue(null);
            document.addEventListener("keydown", shortcut);
        });
        afterEach(() => document.removeEventListener("keydown", shortcut));

        it("returns from a result to the field", () => {
            const { input } = renderPage();
            const link = document.querySelector("a") as HTMLAnchorElement;
            link.focus();
            expect(pressKey(link, "/").defaultPrevented).toBe(true);
            expect(document.activeElement).toBe(input);
        });

        it("lets a visitor type a slash in the field", () => {
            const { input } = renderPage();
            input.focus();
            expect(pressKey(input, "/").defaultPrevented).toBe(false);
        });

        it("does nothing when the visitor switched shortcuts off", () => {
            readPreferences.mockReturnValue('{"keyboardNavigation":false}');
            renderPage();
            const link = document.querySelector("a") as HTMLAnchorElement;
            link.focus();
            expect(pressKey(link, "/").defaultPrevented).toBe(false);
            expect(document.activeElement).toBe(link);
        });

        it("does nothing on a page without the filter", () => {
            document.body.innerHTML = "<p>Article</p>";
            expect(pressKey(document.body, "/").defaultPrevented).toBe(false);
        });
    });
});

describe("tool filter on the page", () => {
    it("reveals the controls and shows every card at first", () => {
        const page = renderPage();
        expect(document.querySelector<HTMLElement>("[data-tool-filter]")?.hidden).toBe(false);
        expect(page.visible()).toEqual(["Aider", "Figma"]);
        expect(page.status()).toBe("");
    });

    it("narrows the cards and restores them when cleared", () => {
        const page = renderPage();
        type(page.input, "design");
        expect(page.visible()).toEqual(["Figma"]);
        expect(page.status()).toBe("Showing 1 of 2 tools.");

        type(page.input, "nothing");
        expect(page.visible()).toEqual([]);
        expect(page.status()).toContain("No tools match");

        type(page.input, "");
        expect(page.visible()).toEqual(["Aider", "Figma"]);
    });

    it("applies a query the browser restored", () => {
        expect(renderPage("aider").visible()).toEqual(["Aider"]);
    });

    it("does nothing on a page without the filter", () => {
        document.body.innerHTML = '<div data-tool-search="aider">Aider</div>';
        expect(() => initToolFilter(document)).not.toThrow();
    });
});
