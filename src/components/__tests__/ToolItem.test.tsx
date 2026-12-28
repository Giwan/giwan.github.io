import React from "react";
import { render, screen } from "@testing-library/react";
import ToolItem from "../ToolsList/ToolItem";
import type { TTool } from "../../types/tools.d";

const baseTool: TTool = {
    title: "Example Tool",
    url: "https://example.com/",
    description: "A described tool that is long enough to pass catalog validation.",
    pricing: { kind: "free" },
    category: "Developer",
    labels: ["engineering", "typescript"],
};

describe("ToolItem", () => {
    it("derives an accessible name from its content, including visible text and new-tab notice", () => {
        render(<ToolItem tool={baseTool} />);

        const link = screen.getByRole("link", { name: /Example Tool/ });
        expect(link).toHaveAttribute("href", "https://example.com/");
        expect(link).not.toHaveAttribute("aria-label");
        expect(link).toHaveTextContent("Read More");
        expect(link).toHaveTextContent("(opens in a new tab)");
        expect(link).toHaveTextContent("Free");
    });

    it("shows a Free plan badge, not a Free one, for tools with paid options", () => {
        render(<ToolItem tool={{ ...baseTool, pricing: { kind: "freemium" } }} />);

        expect(screen.getByText("Free plan")).toBeInTheDocument();
        expect(screen.queryByText("Free")).not.toBeInTheDocument();
        expect(screen.queryByText(/Rate:/)).not.toBeInTheDocument();
    });

    it("keeps paid pricing visible and readable without overriding paragraph text", () => {
        render(
            <ToolItem
                tool={{ ...baseTool, pricing: { kind: "paid", amount: 10, currency: "USD" } }}
            />
        );

        const price = screen.getByText("Rate: USD 10");
        expect(price).not.toHaveAttribute("aria-label");
        expect(screen.getByRole("link", { name: /Rate: USD 10/ })).toBeInTheDocument();
    });

    it("announces star ratings once without hiding the visible reason", () => {
        const { rerender } = render(
            <ToolItem tool={{ ...baseTool, rating: { stars: 4, reason: "Works with many models." } }} />
        );

        expect(screen.getByText("★★★★")).toBeInTheDocument();
        expect(screen.getByText("☆")).toBeInTheDocument();
        expect(screen.getByRole("link", { name: /Rated 4 out of 5 stars/ }))
            .toBeInTheDocument();
        expect(screen.getByRole("link", { name: /Works with many models/ }))
            .toBeInTheDocument();

        rerender(<ToolItem tool={baseTool} />);

        expect(screen.queryByText(/[★☆]/)).not.toBeInTheDocument();
        expect(screen.getByRole("link").getAttribute("aria-label")).toBeNull();
    });

    it("renders label chips", () => {
        render(<ToolItem tool={baseTool} />);

        expect(screen.getByRole("listitem", { name: "Category: engineering" }))
            .toBeInTheDocument();
        expect(screen.getByRole("listitem", { name: "Category: typescript" }))
            .toBeInTheDocument();
    });
});
