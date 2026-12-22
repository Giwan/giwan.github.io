import React from "react";
import {
    Card,
    CardContent,
    CardFooter,
} from "@/components/ui/card";
import ToolRating from "./ToolRating";
import { formatAriaLabel, formatPrice, isFreeTool } from "../../utils/tools/domain";

const STYLES = {
    CARD: "shadow-none transition-all duration-300 border-0 border-t-2 border-primary rounded-none bg-background h-full flex flex-col group/card",
    BADGE_FREE: "ml-2 shrink-0 border border-primary px-1.5 py-0 text-primary text-[11px] uppercase font-bold tracking-widest",
    LINK: "flex h-full flex-col hover:no-underline group focus-editorial",
    TITLE: "text-2xl font-black text-foreground group-hover:text-editorial transition-colors leading-none tracking-tight flex-grow uppercase",
    DESCRIPTION: "text-foreground leading-relaxed text-sm sm:text-base font-serif opacity-90 text-justify hyphens-auto line-clamp-4",
    PRICE_LABEL: "text-[11px] font-mono uppercase tracking-widest text-muted-foreground",
    READ_MORE: "text-[11px] font-mono uppercase tracking-widest text-editorial font-bold group-hover:underline",
    LABEL_CHIP: "rounded-none border border-border px-2 py-1 text-[11px] uppercase font-bold tracking-widest text-muted-foreground"
};

const ToolHeader = React.memo(({ title, isFree }) => (
    <div className="flex items-start justify-between mb-2">
        <h3 className={STYLES.TITLE}>{title}</h3>
        {isFree && (
            <span className={STYLES.BADGE_FREE} aria-label="Free tool">
                Free
            </span>
        )}
    </div>
));

const ToolFooterLabels = React.memo(({ labels, toolUrl }) => {
    if (!Array.isArray(labels) || labels.length === 0) return null;

    return (
        <CardFooter className="pt-0 pb-6 px-0">
            <div
                className="flex flex-wrap gap-1.5 sm:gap-2"
                role="list"
                aria-label="Tool categories and tags"
            >
                {labels.map((label) => (
                    <span
                        key={`${label}-${toolUrl}`}
                        className={STYLES.LABEL_CHIP}
                        role="listitem"
                        aria-label={`Category: ${label}`}
                    >
                        {label}
                    </span>
                ))}
            </div>
        </CardFooter>
    );
});

/** @type {React.NamedExoticComponent<{ tool: import("../../types/tools.d").TTool }>} */
const ToolItem = React.memo(({ tool }) => {
    const isFree = isFreeTool(tool.pricing);

    return (
        <Card className={STYLES.CARD}>
            <CardContent className="pt-6 flex flex-grow flex-col px-0">
                <a
                    className={STYLES.LINK}
                    href={tool.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={formatAriaLabel(tool)}
                >
                    <ToolHeader title={tool.title} isFree={isFree} />
                    {tool.rating && <ToolRating rating={tool.rating} />}

                    <div className="w-full h-px bg-primary/20 mb-4" />

                    <p className={STYLES.DESCRIPTION}>
                        {tool.description}
                    </p>

                    <div className="mt-auto flex items-center justify-between pt-4">
                        {!isFree && (
                            <p className={STYLES.PRICE_LABEL} aria-label="Pricing information">
                                Rate: {formatPrice(tool.pricing)}
                            </p>
                        )}
                        <span className={STYLES.READ_MORE}>
                            Read More →
                        </span>
                    </div>
                </a>
            </CardContent>

            <ToolFooterLabels labels={tool.labels} toolUrl={tool.url} />
        </Card>
    );
});

export default ToolItem;
