import type { TTool } from "../../types/tools.d";
import { normalize } from "../search/match";
import { categoriesOf, formatPrice } from "./domain";

export const toSearchText = (tool: TTool): string =>
    normalize(
        [
            tool.title,
            tool.description,
            ...categoriesOf(tool),
            ...tool.labels,
            formatPrice(tool.pricing),
        ].join(" ")
    );
