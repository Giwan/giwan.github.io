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
    it("shows a Free badge and formatted aria label for free tools", () => {
        render(<ToolItem tool={baseTool} />);

        expect(screen.getByText("Free")).toBeInTheDocument();
        expect(screen.getByRole("link", { name: /Free tool/ })).toHaveAttribute(
            "href",
            "https://example.com/"
        );
    });

    it("shows a Free plan badge, not a Free one, for tools with paid options", () => {
        render(<ToolItem tool={{ ...baseTool, pricing: { kind: "freemium" } }} />);

        expect(screen.getByText("Free plan")).toBeInTheDocument();
        expect(screen.queryByText("Free")).not.toBeInTheDocument();
        expect(screen.queryByText(/Rate:/)).not.toBeInTheDocument();
    });

    it("shows formatted paid pricing without a Free badge", () => {
        render(
            <ToolItem
                tool={{ ...baseTool, pricing: { kind: "paid", amount: 10, currency: "USD" } }}
            />
        );

        expect(screen.queryByText("Free")).not.toBeInTheDocument();
        expect(screen.getByText("Rate: USD 10")).toBeInTheDocument();
        expect(screen.getByRole("link", { name: /Pricing starts at USD 10/ }))
            .toBeInTheDocument();
    });

    it("shows stars with their reason and announces them only for rated tools", () => {
        const { rerender } = render(
            <ToolItem tool={{ ...baseTool, rating: { stars: 4, reason: "Works with many models." } }} />
        );

        expect(screen.getByText("★★★★")).toBeInTheDocument();
        expect(screen.getByText("☆")).toBeInTheDocument();
        expect(screen.getByRole("link", { name: /Rated 4 out of 5 stars: Works with many models/ }))
            .toBeInTheDocument();
        expect(screen.getByText("Works with many models.")).toBeInTheDocument();

        rerender(<ToolItem tool={baseTool} />);

        expect(screen.queryByText(/[★☆]/)).not.toBeInTheDocument();
        expect(screen.getByRole("link").getAttribute("aria-label")).not.toMatch(/Rated/);
    });

    it("renders label chips", () => {
        render(<ToolItem tool={baseTool} />);

        expect(screen.getByRole("listitem", { name: "Category: engineering" }))
            .toBeInTheDocument();
        expect(screen.getByRole("listitem", { name: "Category: typescript" }))
            .toBeInTheDocument();
    });
});
