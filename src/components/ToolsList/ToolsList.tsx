import React from "react";
import type { TCategoryFilter } from "../../data/categories";
import tools from "../../data/tools";
import ToolItem from "./ToolItem";
import { filteredList } from "../../utils/helpers";
import { sortByRating } from "../../utils/tools/domain";

type TProps = {
    category: TCategoryFilter;
};

const ToolsList = ({ category }: TProps) => (
    <section
        aria-label="Tools"
        className="grid gap-6 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
    >
        {sortByRating(filteredList(Object.values(tools), category)).map((tool) => (
            <ToolItem key={tool.url} tool={tool} />
        ))}
    </section>
);

export default ToolsList;
