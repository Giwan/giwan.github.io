import type { TTool } from "../../types/tools.d";
import { normalize } from "../search/match";
import { categoriesOf, describeAlternative, formatPrice, labelsOf } from "./domain";

export const toSearchText = (tool: TTool): string =>
    normalize(
        [
            tool.title,
            tool.description,
            ...categoriesOf(tool),
            ...labelsOf(tool).map(({ text }) => text),
            describeAlternative(tool),
            formatPrice(tool.pricing),
        ].join(" ")
    );
