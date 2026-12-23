import { europeanCountries } from "../../data/countries";
import type { TCardLabel, TCategory, TEuropeanCountry, TPricing, TRating, TTool } from "../../types/tools.d";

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

/** Every category page that lists the tool, starting with its main category. */
export const categoriesOf = ({ category, alsoIn = [] }: TTool): TCategory[] => [category, ...alsoIn];

/** The labels a card shows: the tool's own, then "european" and its country. */
export const labelsOf = ({ labels, europeanCountry }: TTool): TCardLabel[] => {
    const own = labels.map((text) => ({ text }));
    if (europeanCountry === undefined) return own;

    return [
        ...own,
        { text: "european", flag: "EU" },
        { text: europeanCountries[europeanCountry], flag: europeanCountry },
    ];
};

/** The line on a European tool's card, such as "European alternative to Netlify and GitHub Pages". */
export const describeAlternative = ({ alternativeTo = [] }: TTool): string =>
    alternativeTo.length === 0
        ? ""
        : `European alternative to ${new Intl.ListFormat("en").format(alternativeTo)}`;

const formatAmount = (amount: number): string =>
    Number.isInteger(amount) ? String(amount) : amount.toFixed(2);

export const formatPrice = (pricing: TPricing): string => {
    switch (pricing.kind) {
        case "free":
            return "Free";
        case "freemium":
            return "Free plan";
        case "paid":
            return `${pricing.currency} ${formatAmount(pricing.amount)}`;
    }
};

export const describePricing = (pricing: TPricing): string => {
    switch (pricing.kind) {
        case "free":
            return "Free tool.";
        case "freemium":
            return "Free plan, with paid options.";
        case "paid":
            return `Pricing starts at ${formatPrice(pricing)}.`;
    }
};

export const describeRating = (rating?: TRating): string =>
    rating === undefined
        ? ""
        : ` Rated ${rating.stars} out of ${MAX_RATING} stars: ${rating.reason}`;

/**
 * Orders tools from highest to lowest rating. Unrated tools come last, and
 * tools with equal ratings keep their original order.
 */
export const sortByRating = (tools: readonly TTool[]): TTool[] =>
    [...tools].sort((a, b) => (b.rating?.stars ?? 0) - (a.rating?.stars ?? 0));

export const formatAriaLabel = (tool: TTool): string => {
    const separator = tool.description.trimEnd().endsWith(".") ? " " : ". ";
    const alternative = describeAlternative(tool);
    return `Visit ${tool.title}. ${tool.description.trimEnd()}${separator}${alternative && `${alternative}. `}${describePricing(tool.pricing)}${describeRating(tool.rating)}`;
};

export type TCountryGroup = {
    country: TEuropeanCountry;
    /** Country name for headings, such as "United Kingdom". */
    name: string;
    /** Anchor of the group on the page, such as "united-kingdom". */
    id: string;
    tools: TTool[];
};

const toTitleCase = (text: string): string =>
    text.replace(/(^|\s)\S/g, (start) => start.toUpperCase());

/** European tools per country, in alphabetical order. Leaves out countries without tools. */
export const groupByCountry = (tools: readonly TTool[]): TCountryGroup[] =>
    (Object.keys(europeanCountries) as TEuropeanCountry[])
        .map((country) => ({
            country,
            name: toTitleCase(europeanCountries[country]),
            id: europeanCountries[country].replace(/\s+/g, "-"),
            tools: sortByRating(tools.filter((tool) => tool.europeanCountry === country)),
        }))
        .filter((group) => group.tools.length > 0)
        .sort((a, b) => a.name.localeCompare(b.name, "en"));
