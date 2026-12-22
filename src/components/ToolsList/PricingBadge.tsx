import React from "react";
import type { TPricing } from "../../types/tools.d";
import { formatPrice } from "../../utils/tools/domain";
import { cn } from "@/lib/utils";

type TProps = {
    pricing: TPricing;
};

/** Marks tools you can use without paying. Paid tools show their price instead. */
const PricingBadge = ({ pricing }: TProps) =>
    pricing.kind === "paid" ? null : (
        <span
            className={cn(
                "ml-2 shrink-0 border px-1.5 py-0 text-[11px] uppercase font-bold tracking-widest",
                pricing.kind === "free"
                    ? "border-primary text-primary"
                    : "border-border text-muted-foreground"
            )}
        >
            {formatPrice(pricing)}
        </span>
    );

export default PricingBadge;
