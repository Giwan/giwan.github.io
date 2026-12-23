import React from "react";
import type { Post } from "./search.helper";

const SearchResultItem = ({ post }: { post: Post }) => (
    <li className="border-l-4 border-editorial bg-background p-6 transition-colors hover:bg-muted/30">
        <a href={`/blog/${post.id}/`} className="focus-editorial group block" aria-label={`Read article: ${post.title}`}>
            <h2 className="mb-3 text-xl font-black uppercase leading-tight tracking-tight text-foreground transition-colors group-hover:text-editorial">
                {post.title}
            </h2>
            <div className="mt-4 flex items-center justify-between">
                <p className="font-serif text-sm text-muted-foreground">{post.date}</p>
                <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-editorial group-hover:underline" aria-hidden="true">
                    Read More →
                </span>
            </div>
        </a>
    </li>
);

export default SearchResultItem;
