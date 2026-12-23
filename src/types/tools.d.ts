import type { subCategories } from "../data/categories";
import type { europeanCountries } from "../data/countries";
import type labels from "../data/labels";

export type TCategory = (typeof subCategories)[keyof typeof subCategories];
export type TLabel = (typeof labels)[keyof typeof labels];
export type TEuropeanCountry = keyof typeof europeanCountries;
export type TFlag = "EU" | TEuropeanCountry;
/** A label on a tool card, with a flag when it names a place. */
export type TCardLabel = { text: string; flag?: TFlag };
export type CurrencyCode = "USD" | "EUR" | "GBP";

export type TStars = 1 | 2 | 3 | 4 | 5;

export type TRating = { stars: TStars; reason: string };

export type TPricing =
    | { kind: "free" }
    | { kind: "freemium" }
    | { kind: "paid"; amount: number; currency: CurrencyCode };

export type TTool = {
    title: string;
    url: string;
    description: string;
    pricing: TPricing;
    category: TCategory;
    /** Other category pages that list this tool too. */
    alsoIn?: readonly TCategory[];
    labels: TLabel[];
    /** Home country of a European maker. Adds the "european" and country labels. */
    europeanCountry?: TEuropeanCountry;
    /** Titles of non-European catalog tools that this European tool can replace. */
    alternativeTo?: readonly string[];
    rating?: TRating;
    lastVerified?: string;
};

export type TToolCatalog = Readonly<Record<string, TTool>>;
