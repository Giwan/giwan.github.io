import React from "react";
import type { TCategoryFilter } from "../../data/categories";
import tools from "../../data/tools";
import ToolGrid from "./ToolGrid";
import { filteredList } from "../../utils/helpers";
import { sortByRating } from "../../utils/tools/domain";

type TProps = {
    category: TCategoryFilter;
};

const ToolsList = ({ category }: TProps) => (
    <section aria-label="Tools">
        <ToolGrid tools={sortByRating(filteredList(Object.values(tools), category))} />
    </section>
);

export default ToolsList;
