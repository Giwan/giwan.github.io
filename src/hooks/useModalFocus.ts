import { useEffect, useRef } from "react";
import type { RefObject } from "react";
import { cycleFocus, visibleFocusableControls } from "../utils/focusCycle";

/**
 * Owns focus for a modal overlay: moves focus in on open, cycles Tab within the
 * dialog, closes on Escape, and restores focus to the trigger on close.
 */
export const useModalFocus = (
    isOpen: boolean,
    onClose: () => void,
    containerRef: RefObject<HTMLElement | null>
): void => {
    const returnFocusRef = useRef<HTMLElement | null>(null);

    useEffect(() => {
        const container = containerRef.current;
        if (!isOpen || !container) return;

        returnFocusRef.current =
            document.activeElement instanceof HTMLElement ? document.activeElement : null;
        visibleFocusableControls(container)[0]?.focus();

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                event.preventDefault();
                onClose();
                return;
            }
            if (event.key !== "Tab") return;

            const order = visibleFocusableControls(container);
            if (order.length === 0) {
                event.preventDefault();
                return;
            }
            const next = cycleFocus(order, document.activeElement, event.shiftKey);
            event.preventDefault();
            next?.focus();
        };

        document.addEventListener("keydown", handleKeyDown, true);
        return () => {
            document.removeEventListener("keydown", handleKeyDown, true);
            const returnTarget = returnFocusRef.current;
            if (returnTarget?.isConnected) returnTarget.focus();
        };
    }, [isOpen, onClose, containerRef]);
};
