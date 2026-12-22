import type { TPricing, TRating, TTool } from "../../types/tools.d";

export const MAX_RATING = 5;

export const slugFromUrl = (url: string): string => {
    const { hostname, pathname, hash } = new URL(url);
    const host = hostname.replace(/^www\./, "");
    const raw = `${pathname}${hash.replace(/^#/, "-")}`;
    const route = raw
        .replace(/^\/+|\/+$/g, "")
        .replace(/[^a-z0-9]+/gi, "-")
        .replace(/^-+|-+$/g, "")
        .toLowerCase();

    return route ? `${host}/${route}` : host;
};

export const isFreeTool = (pricing: TPricing): boolean => pricing.kind === "free";

export const formatPrice = (pricing: TPricing): string =>
    pricing.kind === "free" ? "Free" : `${pricing.currency} ${pricing.amount}`;

export const describePricing = (pricing: TPricing): string =>
    pricing.kind === "free"
        ? "Free tool."
        : `Pricing starts at ${formatPrice(pricing)}.`;

export const describeRating = (rating?: TRating): string =>
    rating === undefined ? "" : ` Rated ${rating} out of ${MAX_RATING} stars.`;

/**
 * Orders tools from highest to lowest rating. Unrated tools come last, and
 * tools with equal ratings keep their original order.
 */
export const sortByRating = (tools: readonly TTool[]): TTool[] =>
    [...tools].sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));

export const formatAriaLabel = (tool: TTool): string => {
    const separator = tool.description.trimEnd().endsWith(".") ? " " : ". ";
    return `Visit ${tool.title}. ${tool.description.trimEnd()}${separator}${describePricing(tool.pricing)}${describeRating(tool.rating)}`;
};
