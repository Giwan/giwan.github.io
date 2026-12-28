import { isReducedMotionEnabled } from "./accessibilityPreferences";

describe("isReducedMotionEnabled", () => {
    it("follows the system preference when nothing is stored", () => {
        expect(isReducedMotionEnabled(null, true)).toBe(true);
        expect(isReducedMotionEnabled(null, false)).toBe(false);
    });

    it("honours an explicit user choice over the system preference", () => {
        expect(isReducedMotionEnabled('{"reducedMotion":true}', false)).toBe(true);
        expect(isReducedMotionEnabled('{"reducedMotion":false}', true)).toBe(false);
    });

    it("falls back to the system preference for malformed storage", () => {
        expect(isReducedMotionEnabled("not json", true)).toBe(true);
        expect(isReducedMotionEnabled("{}", false)).toBe(false);
    });
});
