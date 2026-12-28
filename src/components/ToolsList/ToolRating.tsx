import React from "react";
import type { TRating } from "../../types/tools.d";
import { MAX_RATING } from "../../utils/tools/domain";

type TProps = {
    rating: TRating;
};

/** Visual stars are decorative; the screen-reader text supplies the accessible rating. */
const ToolRating = ({ rating: { stars, reason } }: TProps) => (
    <div className="mb-3">
        <p className="text-base leading-none tracking-widest" aria-hidden="true">
            <span className="text-editorial">{"★".repeat(stars)}</span>
            <span className="text-muted-foreground">{"☆".repeat(MAX_RATING - stars)}</span>
        </p>
        <p className="mt-2 text-sm leading-snug text-muted-foreground">
            <span className="sr-only">Rated {stars} out of {MAX_RATING} stars: </span>
            {reason}
        </p>
    </div>
);

export default ToolRating;
