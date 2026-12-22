import filteredList from "../filteredList";
import type { TTool } from "../../../types/tools.d";

describe("filtered list ", () => {
    it("should return the parent object if the label was found", () => {
        const toolTemplate: TTool = {
            category: "Developer",
            title: "",
            url: "",
            description: "",
            pricing: { kind: "free" },
            labels: []
        }

        let tools = [{ ...toolTemplate }];
        expect(filteredList(tools)).toEqual(tools);
        expect(filteredList(tools, "design")).toEqual([]);

        tools = [
            {
                ...toolTemplate,
                category: "Design",
            },
        ];
        expect(filteredList(tools, "design")).toEqual(tools);

        tools.push({ ...toolTemplate, category: "Writing" });
        expect(filteredList(tools, "writing")).toMatchObject([
            { category: "Writing" },
        ]);
        expect(filteredList(tools, "design")).toMatchObject([{ category: "Design" }]);
    });
});
