import type { CurrencyCode, TPricing, TTool, TToolCatalog } from "../../types/tools.d";
import { subCategories } from "../../data/categories";
import { europeanCountries } from "../../data/countries";
import labels from "../../data/labels";
import { MAX_RATING, categoriesOf, slugFromUrl } from "./domain";

export type ValidationIssue = {
    slug?: string;
    field: string;
    message: string;
};

export type ValidationResult = {
    isValid: boolean;
    errors: ValidationIssue[];
    warnings: ValidationIssue[];
};

const PRICING_KINDS: readonly TPricing["kind"][] = ["free", "freemium", "paid"];
const REASON_LENGTH = { min: 20, max: 90 };
const MAX_ALTERNATIVES = 2;
const CURRENCIES: readonly CurrencyCode[] = ["USD", "EUR", "GBP"];
const validCategories: readonly string[] = Object.values(subCategories);
const validLabels: readonly string[] = Object.values(labels);
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

export const isValidHttpUrl = (url: string): boolean => {
    try {
        const parsed = new URL(url);
        return parsed.protocol === "https:" || parsed.protocol === "http:";
    } catch {
        return false;
    }
};

const isValidIsoDate = (value: string, now: Date): boolean => {
    if (!ISO_DATE.test(value)) return false;
    const parsed = new Date(`${value}T00:00:00Z`);
    return !Number.isNaN(parsed.getTime()) && parsed.getTime() <= now.getTime();
};

export const validateTool = (
    slug: string,
    tool: TTool,
    now: Date
): ValidationResult => {
    const errors: ValidationIssue[] = [];
    const warnings: ValidationIssue[] = [];
    const add = (list: ValidationIssue[], field: string, message: string) =>
        list.push({ slug, field, message });

    if (!tool.title || tool.title.trim().length === 0) {
        add(errors, "title", "must be a non-empty string");
    }

    if (!isValidHttpUrl(tool.url)) {
        add(errors, "url", "must be an HTTP or HTTPS URL");
    } else if (slugFromUrl(tool.url) !== slug) {
        add(errors, "slug", `must equal slugFromUrl(url), expected "${slugFromUrl(tool.url)}"`);
    }

    if (!tool.description || tool.description.trim().length < 20) {
        add(errors, "description", "must be at least 20 characters");
    }

    if (!tool.pricing || !PRICING_KINDS.includes(tool.pricing.kind)) {
        add(errors, "pricing", `must have kind ${PRICING_KINDS.join(", ")}`);
    } else if (tool.pricing.kind === "paid") {
        if (!Number.isFinite(tool.pricing.amount) || tool.pricing.amount <= 0) {
            add(errors, "pricing.amount", "must be a positive number");
        }
        if (!CURRENCIES.includes(tool.pricing.currency)) {
            add(errors, "pricing.currency", `must be one of ${CURRENCIES.join(", ")}`);
        }
    }

    if (!validCategories.includes(tool.category)) {
        add(errors, "category", `"${tool.category}" is not a defined category`);
    }

    for (const category of tool.alsoIn ?? []) {
        if (!validCategories.includes(category)) {
            add(errors, "alsoIn", `"${category}" is not a defined category`);
        }
    }
    if (new Set(categoriesOf(tool)).size !== categoriesOf(tool).length) {
        add(errors, "alsoIn", "must not repeat a category");
    }

    if (!Array.isArray(tool.labels) || tool.labels.length === 0) {
        add(errors, "labels", "must be a non-empty array");
    } else {
        const seen = new Set<string>();
        for (const label of tool.labels) {
            if (!validLabels.includes(label)) {
                add(errors, "labels", `"${label}" is not a defined label`);
            }
            if (seen.has(label)) {
                add(errors, "labels", `"${label}" is duplicated`);
            }
            seen.add(label);
        }
        if (tool.labels.length > 5) {
            add(warnings, "labels", "has more than 5 labels");
        }
    }

    if (tool.europeanCountry !== undefined && !(tool.europeanCountry in europeanCountries)) {
        add(errors, "europeanCountry", `"${tool.europeanCountry}" is not in src/data/countries.ts`);
    }

    if (tool.rating !== undefined) {
        const { stars, reason } = tool.rating;
        if (!Number.isInteger(stars) || stars < 1 || stars > MAX_RATING) {
            add(errors, "rating.stars", `must be a whole number from 1 to ${MAX_RATING}`);
        }
        const length = reason?.trim().length ?? 0;
        if (length < REASON_LENGTH.min || length > REASON_LENGTH.max) {
            add(
                errors,
                "rating.reason",
                `must be ${REASON_LENGTH.min} to ${REASON_LENGTH.max} characters`
            );
        }
    }

    if (tool.lastVerified !== undefined && !isValidIsoDate(tool.lastVerified, now)) {
        add(errors, "lastVerified", "must be a past or current ISO date (YYYY-MM-DD)");
    }

    return { isValid: errors.length === 0, errors, warnings };
};

/** Checks the `alternativeTo` titles of one tool against the other tools in the catalog. */
const findAlternativeIssues = (
    slug: string,
    { alternativeTo, europeanCountry }: TTool,
    toolsByTitle: ReadonlyMap<string, TTool>
): ValidationIssue[] => {
    if (alternativeTo === undefined) return [];

    const messages = alternativeTo.flatMap((title) => {
        const target = toolsByTitle.get(title);
        if (!target) return [`"${title}" is not the title of a tool in the catalog`];
        return target.europeanCountry ? [`"${title}" is a European tool`] : [];
    });
    if (europeanCountry === undefined) messages.push("needs a europeanCountry");
    if (alternativeTo.length < 1 || alternativeTo.length > MAX_ALTERNATIVES) {
        messages.push(`must name 1 to ${MAX_ALTERNATIVES} tools`);
    }
    if (new Set(alternativeTo).size !== alternativeTo.length) messages.push("must not repeat a tool");

    return messages.map((message) => ({ slug, field: "alternativeTo", message }));
};

const formatIssue = (issue: ValidationIssue) =>
    `${issue.slug ?? "catalog"}.${issue.field}: ${issue.message}`;

export const validateCatalog = (
    catalog: TToolCatalog,
    now: Date = new Date()
): ValidationResult => {
    const errors: ValidationIssue[] = [];
    const warnings: ValidationIssue[] = [];
    const titles = new Map<string, string>();
    const urls = new Map<string, string>();
    const toolsByTitle = new Map(Object.values(catalog).map((tool) => [tool.title, tool]));

    for (const [slug, tool] of Object.entries(catalog)) {
        const result = validateTool(slug, tool, now);
        errors.push(...result.errors, ...findAlternativeIssues(slug, tool, toolsByTitle));
        warnings.push(...result.warnings);

        if (tool.title) {
            const previous = titles.get(tool.title);
            if (previous) {
                errors.push({ slug, field: "title", message: `duplicates "${previous}"` });
            } else {
                titles.set(tool.title, slug);
            }
        }

        const previousUrl = urls.get(tool.url);
        if (previousUrl) {
            errors.push({ slug, field: "url", message: `duplicates "${previousUrl}"` });
        } else {
            urls.set(tool.url, slug);
        }
    }

    if (Object.keys(catalog).length === 0) {
        errors.push({ field: "catalog", message: "must not be empty" });
    }

    return {
        isValid: errors.length === 0,
        errors,
        warnings,
    };
};

export const formatValidationIssues = (result: ValidationResult): string[] => [
    ...result.errors.map(formatIssue),
    ...result.warnings.map((issue) => `warning: ${formatIssue(issue)}`),
];
