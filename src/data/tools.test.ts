import catalog from "./tools";

const toolsByTitle = new Map(Object.values(catalog).map((tool) => [tool.title, tool]));

describe("tools catalog", () => {
    it.each([
        ["Stitch", "https://stitch.google.com/"],
        ["Juice", "https://tryjuice.ai/"],
        ["Lumo", "https://proton.me/lumo"],
    ])("mentions %s at its canonical URL", (title, url) => {
        expect(toolsByTitle.get(title)?.url).toBe(url);
    });
});
