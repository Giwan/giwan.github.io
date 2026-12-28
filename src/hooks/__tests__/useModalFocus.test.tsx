import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { useModalFocus } from "../useModalFocus";

const Modal = ({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) => {
    const ref = React.useRef<HTMLDivElement>(null);
    useModalFocus(isOpen, onClose, ref);
    if (!isOpen) return null;
    return (
        <div ref={ref} role="dialog" aria-modal="true" aria-label="Menu">
            <button type="button">First</button>
            <button type="button">Last</button>
        </div>
    );
};

describe("useModalFocus", () => {
    it("moves focus into the dialog and restores it to the trigger on close", () => {
        const onClose = jest.fn();
        const { rerender } = render(
            <>
                <button type="button">Trigger</button>
                <Modal isOpen={false} onClose={onClose} />
            </>
        );
        screen.getByRole("button", { name: "Trigger" }).focus();
        rerender(
            <>
                <button type="button">Trigger</button>
                <Modal isOpen={true} onClose={onClose} />
            </>
        );

        expect(screen.getByRole("button", { name: "First" })).toHaveFocus();

        rerender(
            <>
                <button type="button">Trigger</button>
                <Modal isOpen={false} onClose={onClose} />
            </>
        );
        expect(screen.getByRole("button", { name: "Trigger" })).toHaveFocus();
    });

    it("cycles Tab and Shift+Tab within the dialog", () => {
        render(
            <>
                <button type="button">Outside</button>
                <Modal isOpen={true} onClose={jest.fn()} />
            </>
        );
        const first = screen.getByRole("button", { name: "First" });
        const last = screen.getByRole("button", { name: "Last" });

        fireEvent.keyDown(document, { key: "Tab" });
        expect(last).toHaveFocus();
        fireEvent.keyDown(document, { key: "Tab" });
        expect(first).toHaveFocus();
        fireEvent.keyDown(document, { key: "Tab", shiftKey: true });
        expect(last).toHaveFocus();
    });

    it("closes on Escape", () => {
        const onClose = jest.fn();
        render(<Modal isOpen={true} onClose={onClose} />);

        fireEvent.keyDown(document, { key: "Escape" });
        expect(onClose).toHaveBeenCalledTimes(1);
    });
});
