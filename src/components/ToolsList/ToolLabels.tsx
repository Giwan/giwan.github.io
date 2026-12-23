import React from "react";
import { CardFooter } from "@/components/ui/card";
import type { TCardLabel } from "../../types/tools.d";
import Flag from "./Flag";

const CHIP =
    "inline-flex items-center gap-1.5 rounded-none border border-border px-2 py-1 text-[11px] uppercase font-bold tracking-widest text-muted-foreground";

const ToolLabels = ({ labels }: { labels: readonly TCardLabel[] }) => (
    <CardFooter className="pt-0 pb-6 px-0">
        <div className="flex flex-wrap gap-1.5 sm:gap-2" role="list" aria-label="Tool categories and tags">
            {labels.map(({ text, flag }) => (
                <span key={text} className={CHIP} role="listitem" aria-label={`Category: ${text}`}>
                    {flag && <Flag code={flag} />}
                    {text}
                </span>
            ))}
        </div>
    </CardFooter>
);

export default ToolLabels;
