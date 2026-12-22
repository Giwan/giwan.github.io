import React from "react";
import type { TRating } from "../../types/tools.d";
import { MAX_RATING } from "../../utils/tools/domain";

type TProps = {
    rating: TRating;
};

/**
 * Decorative stars: the card link announces the rating through its aria-label.
 */
const ToolRating = ({ rating }: TProps) => (
    <p className="mb-3 text-base leading-none tracking-widest" aria-hidden="true" data-rating={rating}>
        <span className="text-editorial">{"★".repeat(rating)}</span>
        <span className="text-muted-foreground">{"☆".repeat(MAX_RATING - rating)}</span>
    </p>
);

export default ToolRating;
