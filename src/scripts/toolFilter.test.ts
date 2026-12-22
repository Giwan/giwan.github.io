import { initToolFilter } from "./toolFilter";

const renderPage = (value = "") => {
    document.body.innerHTML = `
        <div data-tool-filter hidden>
            <input type="search" value="${value}" />
            <p data-tool-filter-status></p>
        </div>
        <div data-tool-search="aider terminal">Aider</div>
        <div data-tool-search="figma design">Figma</div>`;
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
