import React from "react";
import type { TCountryGroup } from "../../utils/tools/domain";
import Flag from "./Flag";
import ToolGrid from "./ToolGrid";

const CountrySection = ({ country, name, id, tools }: TCountryGroup) => (
    <section aria-labelledby={id}>
        {/* Focusable, so a jump link moves keyboard and screen reader focus here. */}
        <h2
            id={id}
            tabIndex={-1}
            className="mb-4 flex scroll-mt-24 items-center gap-3 text-2xl font-serif font-bold tracking-tight"
        >
            <Flag code={country} />
            {name}
        </h2>
        <ToolGrid tools={tools} />
    </section>
);

export default CountrySection;
