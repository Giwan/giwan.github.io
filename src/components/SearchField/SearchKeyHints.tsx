import React from "react";

const Key = ({ children }: { children: string }) => (
    <kbd className="border border-border px-1.5 py-0.5 font-mono text-[11px]">{children}</kbd>
);

const SearchKeyHints = ({ id }: { id: string }) => (
    <p
        id={id}
        className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground pointer-coarse:hidden"
    >
        <span><Key>/</Key> to search</span>
        <span><Key>↓</Key> or <Key>Enter</Key> for the results</span>
        <span><Key>Esc</Key> to clear</span>
    </p>
);

export default SearchKeyHints;
