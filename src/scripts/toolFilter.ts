import { describeMatches, matchesQuery } from "../utils/tools/filter";
import { areShortcutsEnabled, filterFieldAction, isFilterShortcut } from "../utils/tools/filterKeys";

export type FilterItem = {
    text: string;
    setVisible: (visible: boolean) => void;
    focus: () => void;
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
    focusFirstMatch: (query: string): void => {
        items.find((item) => matchesQuery(item.text, query))?.focus();
    },
});

export type FilterShortcutDependencies = {
    root: ParentNode;
    readPreferences: () => string | null;
};

const isTypingIn = (target: EventTarget | null): boolean =>
    target instanceof HTMLElement &&
    (target.isContentEditable || target.matches("input, textarea, select"));

/**
 * Moves focus to the filter from anywhere on the page. Register it once per
 * document: it looks the field up on each press, so it survives page swaps.
 */
export const createFilterShortcut = ({ root, readPreferences }: FilterShortcutDependencies) => (
    event: KeyboardEvent
): void => {
    const context = {
        isTyping: isTypingIn(event.target),
        shortcutsEnabled: areShortcutsEnabled(readPreferences()),
    };
    if (!isFilterShortcut(event, context)) return;
    const input = root.querySelector<HTMLInputElement>("[data-tool-filter]:not([hidden]) input");
    if (!input) return;
    event.preventDefault();
    input.focus();
    input.select();
};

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
            focus: () => card.querySelector<HTMLElement>("a[href]")?.focus(),
        })),
        setStatus: (message) => {
            status.textContent = message;
        },
    });

    input.addEventListener("input", () => filter.apply(input.value));
    input.addEventListener("keydown", (event) => {
        const action = filterFieldAction(event);
        if (!action) return;
        event.preventDefault();
        if (action === "go-to-results") {
            filter.focusFirstMatch(input.value);
            return;
        }
        input.value = "";
        filter.apply("");
    });
    container.hidden = false;
    // The browser can restore an earlier query when the visitor comes back.
    if (input.value) filter.apply(input.value);
};
