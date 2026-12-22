import React from "react";
import tools from "../../data/tools";
import ToolItem from "./ToolItem";
import { filteredList } from "../../utils/helpers";
import { sortByRating } from "../../utils/tools/domain";

const ToolsList = React.memo(({ category }) => (
    <section className="grid gap-6 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {sortByRating(filteredList(Object.values(tools), category)).map((tool) => (
            <ToolItem key={tool.url} tool={tool} />
        ))}
    </section>
));

export default ToolsList;
