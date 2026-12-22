import type { TTool } from "../../types/tools.d";

/**
 * Filters tools by exact category match, case-insensitively.
 */
export const filteredList = (tools: readonly TTool[], category?: string): TTool[] => {
    if (!category || category.toLowerCase() === "all") return [...tools];

    const target = category.toLowerCase();
    return tools.filter((tool) => tool.category.toLowerCase() === target);
};

export default filteredList;
