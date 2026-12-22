import filteredList from "../filteredList";
import catalog from "../../../data/tools";
import { subCategories } from "../../../data/categories";

const tools = Object.values(catalog);

describe("Filtering Integration with Canonical Tool Catalog", () => {
    it("should filter tools correctly for all new categories", () => {
        const expectations: Array<[string, number]> = [
            [subCategories.AGENTS_CLI, 5],
            [subCategories.IDE, 5],
            [subCategories.HOSTING, 5],
            [subCategories.FRAMEWORKS, 5],
            [subCategories.TESTING, 5],
            [subCategories.MONITORING, 5],
        ];

        for (const [category, minimum] of expectations) {
            const matched = filteredList(tools, category);
            expect(matched.length).toBeGreaterThanOrEqual(minimum);
            matched.forEach((tool) => {
                expect(tool.category).toBe(category);
            });
        }
    });

    it("should return all tools when no category is specified", () => {
        const allTools = filteredList(tools);
        expect(allTools).toEqual(tools);
        expect(allTools.length).toBeGreaterThan(50);
    });

    it("should return all tools when 'all' category is specified", () => {
        expect(filteredList(tools, "all")).toEqual(tools);
    });

    it("should handle case-insensitive exact matching", () => {
        expect(filteredList(tools, "design"))
            .toEqual(filteredList(tools, "DESIGN"));
        expect(filteredList(tools, "Design"))
            .toEqual(filteredList(tools, "design"));
        expect(filteredList(tools, "design").length).toBeGreaterThan(0);
    });

    it("should not match partial category names", () => {
        expect(filteredList(tools, "Desig")).toEqual([]);
        expect(filteredList(tools, "NonExistentCategory")).toEqual([]);
    });

    it("should verify all categories have tools", () => {
        Object.values(subCategories).forEach((category) => {
            expect(filteredList(tools, category).length).toBeGreaterThan(0);
        });
    });

    it("should maintain data integrity across all tools", () => {
        tools.forEach((tool) => {
            expect(typeof tool.title).toBe("string");
            expect(typeof tool.url).toBe("string");
            expect(typeof tool.description).toBe("string");
            expect(Array.isArray(tool.labels)).toBe(true);
            expect(["free", "freemium", "paid"]).toContain(tool.pricing.kind);
        });
    });

    it("should verify category consistency", () => {
        const definedCategories = Object.values(subCategories);
        const toolCategories = [...new Set(tools.map((tool) => tool.category))];

        toolCategories.forEach((category) => {
            expect(definedCategories).toContain(category);
        });
    });
});
