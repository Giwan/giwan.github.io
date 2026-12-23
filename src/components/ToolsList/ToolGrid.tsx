import React from "react";
import type { TTool } from "../../types/tools.d";
import ToolItem from "./ToolItem";

const ToolGrid = ({ tools }: { tools: readonly TTool[] }) => (
    <div className="grid gap-6 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {tools.map((tool) => (
            <ToolItem key={tool.url} tool={tool} />
        ))}
    </div>
);

export default ToolGrid;
