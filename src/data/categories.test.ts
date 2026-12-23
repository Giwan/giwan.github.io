import {
    categoriesList,
    categoryPages,
    categoryPath,
    europeanToolsPage,
    europeanToolsPath,
    subCategories,
    toolsPage,
} from "./categories";

const pages = [toolsPage, europeanToolsPage, ...Object.values(categoryPages)];

describe("category pages", () => {
    it("gives every page its own title and description", () => {
        expect(new Set(pages.map((page) => page.title)).size).toBe(pages.length);
        expect(new Set(pages.map((page) => page.description)).size).toBe(pages.length);
    });

    it.each(pages.map((page) => [page.title, page] as const))(
        "keeps the metadata of \"%s\" within search result lengths",
        (_, { title, description }) => {
            expect(title.length).toBeGreaterThanOrEqual(30);
            expect(title.length).toBeLessThanOrEqual(70);
            expect(description.length).toBeGreaterThanOrEqual(120);
            expect(description.length).toBeLessThanOrEqual(160);
        }
    );

    it("gives every tools page a distinct URL that needs no encoding", () => {
        const paths = [...categoriesList.map(categoryPath), europeanToolsPath];

        // Case-insensitive, because two paths that differ only in case share one
        // folder on a case-insensitive disk.
        expect(new Set(paths.map((path) => path.toLowerCase())).size).toBe(
            Object.keys(subCategories).length + 2
        );
        for (const path of paths) expect(path).toMatch(/^\/tools\/([A-Za-z-]+\/)?$/);
    });
});
