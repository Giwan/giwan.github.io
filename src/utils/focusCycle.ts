export const FOCUSABLE_SELECTOR = [
    "a[href]",
    "button:not([disabled])",
    "input:not([disabled])",
    "select:not([disabled])",
    "textarea:not([disabled])",
    "summary",
    '[tabindex]:not([tabindex="-1"])',
].join(", ");

const HIDDEN_ANCESTOR_SELECTOR = "[hidden], [inert], [aria-hidden='true']";

export const isFocusableControl = (element: HTMLElement): boolean => {
    if (!element.matches(FOCUSABLE_SELECTOR)) return false;
    const style = window.getComputedStyle(element);
    if (style.display === "none" || style.visibility === "hidden") return false;
    return !element.closest(HIDDEN_ANCESTOR_SELECTOR);
};

export const visibleFocusableControls = (root: ParentNode): HTMLElement[] =>
    [...root.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)].filter(isFocusableControl);

export const cycleFocus = (
    order: readonly HTMLElement[],
    active: Element | null,
    backwards: boolean
): HTMLElement | null => {
    if (order.length === 0) return null;
    const index = active ? order.indexOf(active as HTMLElement) : -1;
    if (index === -1) return backwards ? order[order.length - 1] : order[0];
    const offset = backwards ? -1 : 1;
    return order[(index + offset + order.length) % order.length];
};
