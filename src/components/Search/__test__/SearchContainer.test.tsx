import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import SearchContainer from "../SearchContainer";

jest.mock("@/cache/searchData", () => ({
    posts: [
        { id: "2026-12-10-factory-functions", date: "2026-12-10", title: "Factory functions" },
        { id: "2018-11-11-ssr-with-react", date: "2018-11-11", title: "SSR with React" },
    ],
}));

const renderSearch = (url = "/search/") => {
    window.history.replaceState({}, "", url);
    render(<SearchContainer />);
    return screen.getByRole("searchbox", { name: /search articles/i });
};
const type = (input: HTMLElement, value: string) => fireEvent.change(input, { target: { value } });

describe("article search", () => {
    it("starts in the field and shows results while typing", () => {
        const input = renderSearch();
        expect(input).toHaveFocus();
        type(input, "factory");
        expect(screen.getByRole("link")).toHaveAttribute("href", "/blog/2026-12-10-factory-functions/");
        expect(screen.getByRole("status")).toHaveTextContent("Showing 1 of 2 articles.");
        expect(window.location.search).toBe("?q=factory");
    });

    it("runs the search of a shared link", () => {
        expect(renderSearch("/search/?q=react")).toHaveValue("react");
        expect(screen.getByRole("link", { name: /ssr with react/i })).toBeInTheDocument();
    });

    it("moves to the first result with Down and clears with Escape", () => {
        const input = renderSearch();
        type(input, "react");
        fireEvent.keyDown(input, { key: "ArrowDown" });
        expect(screen.getByRole("link")).toHaveFocus();

        fireEvent.keyDown(input, { key: "Escape" });
        expect(input).toHaveValue("");
        expect(input).toHaveFocus();
        expect(window.location.search).toBe("");
    });

    it("says clearly when nothing matches, and returns to the field when cleared", () => {
        const input = renderSearch();
        type(input, "zzzz");
        expect(screen.getByRole("heading", { name: /no articles found for “zzzz”/i })).toBeVisible();
        fireEvent.click(screen.getByRole("button", { name: "Clear search" }));
        expect(screen.queryByText(/no articles found/i)).not.toBeInTheDocument();
        expect(input).toHaveFocus();
    });
});
