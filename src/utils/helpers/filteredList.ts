import type { TTool } from "../../types/tools.d";
import { categoriesOf } from "../tools/domain";

/**
 * Filters tools by exact category match, case-insensitively. A tool matches every
 * category that lists it.
 */
export const filteredList = (tools: readonly TTool[], category?: string): TTool[] => {
    if (!category || category.toLowerCase() === "all") return [...tools];

    const target = category.toLowerCase();
    return tools.filter((tool) =>
        categoriesOf(tool).some((name) => name.toLowerCase() === target)
    );
};

export default filteredList;
