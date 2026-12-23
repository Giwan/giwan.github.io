import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { AstroIntegration } from "astro";
import { findBrokenLinks, formatBrokenLinks } from "../utils/links/internalLinks";
import type { BuiltPage } from "../utils/links/internalLinks";

const listFiles = async (outputDir: string): Promise<string[]> => {
    const entries = await fs.readdir(outputDir, { recursive: true, withFileTypes: true });
    return entries
        .filter((entry) => entry.isFile())
        .map((entry) => path.relative(outputDir, path.join(entry.parentPath, entry.name)))
        .map((file) => `/${file.split(path.sep).join("/")}`);
};

const readPages = (outputDir: string, files: readonly string[]): Promise<BuiltPage[]> =>
    Promise.all(
        files
            .filter((file) => file.endsWith(".html"))
            .map(async (file) => ({
                path: file.replace(/index\.html$/, ""),
                html: await fs.readFile(path.join(outputDir, file), "utf8"),
            }))
    );

/** Fails the build when a page links to a missing page or omits a trailing slash. */
export default function internalLinksIntegration(siteUrl: string): AstroIntegration {
    return {
        name: "internal-links",
        hooks: {
            "astro:build:done": async ({ dir, logger }) => {
                const outputDir = fileURLToPath(dir);
                const files = await listFiles(outputDir);
                const pages = await readPages(outputDir, files);
                const broken = findBrokenLinks(pages, new Set(files), siteUrl);
                if (broken.length > 0) {
                    throw new Error(`Broken internal links:\n${formatBrokenLinks(broken)}`);
                }
                logger.info(`Internal links are valid on ${pages.length} pages.`);
            },
        },
    };
}
