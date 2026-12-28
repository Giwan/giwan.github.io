import React from "react";
import type { TCountryGroup } from "../../utils/tools/domain";
import Flag from "./Flag";

const LINK =
    "focus-editorial inline-flex h-9 items-center gap-2 rounded-none border border-control-border px-3 text-[11px] font-bold uppercase tracking-widest text-muted-foreground transition-colors hover:border-editorial hover:text-editorial";

/** Jumps to a country further down the page. */
const CountryLinks = ({ groups }: { groups: readonly TCountryGroup[] }) => (
    <nav aria-label="Countries">
        <ul className="flex flex-wrap gap-2 sm:gap-3">
            {groups.map(({ country, name, id, tools }) => (
                <li key={country}>
                    <a href={`#${id}`} className={LINK}>
                        <Flag code={country} />
                        {name} ({tools.length})
                    </a>
                </li>
            ))}
        </ul>
    </nav>
);

export default CountryLinks;
