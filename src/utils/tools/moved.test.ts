import { hasMoved } from "./moved";

describe("hasMoved", () => {
    it.each([
        ["another domain", "https://cursor.sh/", "https://cursor.com/"],
        ["another domain ending", "https://neon.tech/", "https://neon.com/"],
        ["another owner on a shared host", "https://a.github.io/", "https://b.github.io/"],
        ["another domain under a two-part suffix", "https://a.co.uk/", "https://b.co.uk/"],
        ["a renamed repository", "https://github.com/block/goose", "https://github.com/aaif-goose/goose"],
        ["a product page that falls back to the home page", "https://a.com/product", "https://a.com/"],
    ])("reports %s", (_, listed, final) => {
        expect(hasMoved(listed, final)).toBe(true);
    });

    it.each([
        ["the same URL", "https://a.com/x", "https://a.com/x"],
        ["www and a trailing slash", "https://a.com/x", "https://www.a.com/x/"],
        ["letter case", "https://github.com/QwenLM/qwen-code", "https://github.com/qwenlm/qwen-code"],
        ["a home page that adds a locale", "https://a.com/", "https://a.com/en-us/"],
        ["a login page on the same site", "https://docs.a.com/", "https://accounts.a.com/login?next=x"],
        ["an upgrade to HTTPS", "http://a.com/", "https://a.com/"],
    ])("ignores %s", (_, listed, final) => {
        expect(hasMoved(listed, final)).toBe(false);
    });
});
