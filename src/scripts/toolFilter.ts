import { describeMatches, matchesQuery } from "../utils/tools/filter";

export type FilterItem = {
    text: string;
    setVisible: (visible: boolean) => void;
};

export type ToolFilterDependencies = {
    items: readonly FilterItem[];
    setStatus: (message: string) => void;
};

export const createToolFilter = ({ items, setStatus }: ToolFilterDependencies) => ({
    apply: (query: string): void => {
        const matches = items.map((item) => matchesQuery(item.text, query));
        items.forEach((item, index) => item.setVisible(matches[index]));
        setStatus(describeMatches(matches.filter(Boolean).length, items.length, query));
    },
});

/** Wires the filter to the page. Does nothing on pages without the filter. */
export const initToolFilter = (root: ParentNode): void => {
    const container = root.querySelector<HTMLElement>("[data-tool-filter]");
    const input = container?.querySelector<HTMLInputElement>("input");
    const status = container?.querySelector<HTMLElement>("[data-tool-filter-status]");
    if (!container || !input || !status) return;

    const cards = [...root.querySelectorAll<HTMLElement>("[data-tool-search]")];
    const filter = createToolFilter({
        items: cards.map((card) => ({
            text: card.dataset.toolSearch ?? "",
            setVisible: (visible) => {
                card.hidden = !visible;
            },
        })),
        setStatus: (message) => {
            status.textContent = message;
        },
    });

    input.addEventListener("input", () => filter.apply(input.value));
    container.hidden = false;
    // The browser can restore an earlier query when the visitor comes back.
    if (input.value) filter.apply(input.value);
};
