import React from "react";
import type { TRating } from "../../types/tools.d";
import { MAX_RATING } from "../../utils/tools/domain";

type TProps = {
    rating: TRating;
};

/**
 * Hidden from screen readers: the card link announces the rating and its reason
 * through its aria-label.
 */
const ToolRating = ({ rating: { stars, reason } }: TProps) => (
    <div className="mb-3" aria-hidden="true" data-rating={stars}>
        <p className="text-base leading-none tracking-widest">
            <span className="text-editorial">{"★".repeat(stars)}</span>
            <span className="text-muted-foreground">{"☆".repeat(MAX_RATING - stars)}</span>
        </p>
        <p className="mt-2 text-sm leading-snug text-muted-foreground">{reason}</p>
    </div>
);

export default ToolRating;
