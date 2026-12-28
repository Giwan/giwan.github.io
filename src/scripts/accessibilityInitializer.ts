/**
 * Accessibility initialization script
 * Marks keyboard-driven interaction so CSS can adapt if needed.
 * Skip-link focus/scroll and all shortcuts are owned by
 * `AccessibilityManager` and `src/scripts/keyboardShortcuts.ts`.
 */

function setupFocusManagement(): void {
    document.addEventListener("keydown", (event) => {
        if (event.key === "Tab") document.body.classList.add("keyboard-navigation");
    });

    document.addEventListener("mousedown", () => {
        document.body.classList.remove("keyboard-navigation");
    });
}

export function initializeAccessibility(): void {
    if (document.documentElement.dataset.a11yInit === "true") return;
    document.documentElement.dataset.a11yInit = "true";
    setupFocusManagement();
}

initializeAccessibility();
