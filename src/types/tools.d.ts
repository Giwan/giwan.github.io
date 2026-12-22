import type { subCategories } from "../data/categories";
import type labels from "../data/labels";

export type TCategory = (typeof subCategories)[keyof typeof subCategories];
export type TLabel = (typeof labels)[keyof typeof labels];
export type CurrencyCode = "USD" | "EUR" | "GBP";

export type TRating = 1 | 2 | 3 | 4 | 5;

export type TPricing =
    | { kind: "free" }
    | { kind: "paid"; amount: number; currency: CurrencyCode };

export type TTool = {
    title: string;
    url: string;
    description: string;
    pricing: TPricing;
    category: TCategory;
    labels: TLabel[];
    rating?: TRating;
    lastVerified?: string;
};

export type TToolCatalog = Readonly<Record<string, TTool>>;
