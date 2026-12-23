import { initToolFilter } from "./toolFilter";

const renderPage = (restored = "", urlQuery = "") => {
    document.body.innerHTML = `
        <div data-tool-filter hidden>
            <input type="search" data-search-field value="${restored}" />
            <p data-search-status></p>
        </div>
        <div data-tool-search="aider terminal"><a href="/aider">Aider</a></div>
        <div data-tool-search="figma design"><a href="/figma">Figma</a></div>
        <div data-search-no-results hidden>
            <span data-search-no-results-query></span>
            <button data-search-clear>Clear search</button>
        </div>`;
    const written: string[] = [];
    initToolFilter(document, { read: () => urlQuery, write: (query) => written.push(query) });
    return {
        input: document.querySelector("input") as HTMLInputElement,
        visible: () =>
            [...document.querySelectorAll<HTMLElement>("[data-tool-search]")]
                .filter((card) => !card.hidden)
                .map((card) => card.textContent),
        status: () => document.querySelector("[data-search-status]")?.textContent,
        noResults: () => {
            const panel = document.querySelector<HTMLElement>("[data-search-no-results]");
            return panel?.hidden ? null : panel?.querySelector("span")?.textContent;
        },
        written,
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
        expect(page.status()).toBe('No tools found for "nothing".');

        type(page.input, "");
        expect(page.visible()).toEqual(["Aider", "Figma"]);
    });

    it("says clearly when nothing matches, and offers to clear the search", () => {
        const page = renderPage();
        type(page.input, "design");
        expect(page.noResults()).toBeNull();

        type(page.input, " nothing ");
        expect(page.noResults()).toBe("nothing");

        document.querySelector<HTMLElement>("[data-search-clear]")?.click();
        expect(page.noResults()).toBeNull();
        expect(page.visible()).toEqual(["Aider", "Figma"]);
        expect(document.activeElement).toBe(page.input);
    });

    it("keeps the query in the URL and applies the query of a shared link", () => {
        const page = renderPage("", "figma");
        expect(page.input.value).toBe("figma");
        expect(page.visible()).toEqual(["Figma"]);
        type(page.input, "aider");
        expect(page.written).toEqual(["aider"]);
    });

    it("applies a query the browser restored", () => {
        expect(renderPage("aider").visible()).toEqual(["Aider"]);
    });

    it("does nothing on a page without the filter", () => {
        document.body.innerHTML = '<div data-tool-search="aider">Aider</div>';
        expect(() => initToolFilter(document, { read: () => "", write: () => {} })).not.toThrow();
    });
});
