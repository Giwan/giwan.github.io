import type { TTool } from "../../types/tools.d";
import { normalize } from "../search/match";
import { categoriesOf, formatPrice, labelsOf } from "./domain";

export const toSearchText = (tool: TTool): string =>
    normalize(
        [
            tool.title,
            tool.description,
            ...categoriesOf(tool),
            ...labelsOf(tool).map(({ text }) => text),
            formatPrice(tool.pricing),
        ].join(" ")
    );
