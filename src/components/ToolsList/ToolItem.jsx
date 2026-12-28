import React from "react";
import {
    Card,
    CardContent,
} from "@/components/ui/card";
import PricingBadge from "./PricingBadge";
import ToolLabels from "./ToolLabels";
import ToolRating from "./ToolRating";
import { describeAlternative, formatPrice, labelsOf } from "../../utils/tools/domain";
import { toSearchText } from "../../utils/tools/filter";

const STYLES = {
    CARD: "shadow-none transition-all duration-300 border-0 border-t-2 border-primary rounded-none bg-background h-full flex flex-col group/card",
    LINK: "flex h-full flex-col hover:no-underline group focus-editorial",
    TITLE: "text-2xl font-black text-foreground group-hover:text-editorial transition-colors leading-none tracking-tight flex-grow uppercase",
    DESCRIPTION: "text-foreground leading-relaxed text-sm sm:text-base font-serif opacity-90 text-justify hyphens-auto line-clamp-4",
    ALTERNATIVE: "mt-3 text-sm font-medium text-foreground",
    PRICE_LABEL: "text-[11px] font-mono uppercase tracking-widest text-muted-foreground",
    READ_MORE: "text-[11px] font-mono uppercase tracking-widest text-editorial font-bold group-hover:underline"
};

const ToolHeader = React.memo(({ title, pricing }) => (
    <div className="flex items-start justify-between mb-2">
        <h3 className={STYLES.TITLE}>{title}</h3>
        <PricingBadge pricing={pricing} />
    </div>
));

/** @type {React.NamedExoticComponent<{ tool: import("../../types/tools.d").TTool }>} */
const ToolItem = React.memo(({ tool }) => {
    return (
        <Card className={STYLES.CARD} data-tool-search={toSearchText(tool)}>
            <CardContent className="pt-6 flex flex-grow flex-col px-0">
                <a
                    className={STYLES.LINK}
                    href={tool.url}
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    <ToolHeader title={tool.title} pricing={tool.pricing} />
                    {tool.rating && <ToolRating rating={tool.rating} />}

                    <div className="w-full h-px bg-primary/20 mb-4" />

                    <p className={STYLES.DESCRIPTION}>
                        {tool.description}
                    </p>
                    {tool.alternativeTo && (
                        <p className={STYLES.ALTERNATIVE}>{describeAlternative(tool)}</p>
                    )}

                    <div className="mt-auto flex items-center justify-between pt-4">
                        {tool.pricing.kind === "paid" && (
                            <p className={STYLES.PRICE_LABEL}>
                                Rate: {formatPrice(tool.pricing)}
                            </p>
                        )}
                        <span className={STYLES.READ_MORE}>
                            Read More <span aria-hidden="true">→</span>
                            <span className="sr-only"> (opens in a new tab)</span>
                        </span>
                    </div>
                </a>
            </CardContent>

            <ToolLabels labels={labelsOf(tool)} />
        </Card>
    );
});

export default ToolItem;
