export const ACCESSIBILITY_PREFERENCES_KEY = "accessibility-preferences";

/** Resolves the effective reduced-motion setting from user preference and system setting. */
export const isReducedMotionEnabled = (
    storedPreferences: string | null,
    systemPrefersReducedMotion: boolean
): boolean => {
    if (!storedPreferences) return systemPrefersReducedMotion;
    try {
        const parsed: unknown = JSON.parse(storedPreferences);
        if (typeof parsed === "object" && parsed !== null && "reducedMotion" in parsed) {
            return (parsed as { reducedMotion?: unknown }).reducedMotion === true;
        }
    } catch {
        // Malformed storage falls back to the system preference.
    }
    return systemPrefersReducedMotion;
};
