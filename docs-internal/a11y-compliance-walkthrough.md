# Walkthrough: WCAG 2.2 AA and keyboard-only compliance

Plan: `docs-internal/a11y-compliance-plan.md`.

## Before and after

`npm run audit:a11y` runs `scripts/a11y-audit.mjs` (axe-core over every built
page in light and dark themes, plus target-size and accessible-name checks) and
`scripts/a11y-keyboard-check.mjs` (a keyboard-only Puppeteer walkthrough).

| Measure | Before | After |
| --- | --- | --- |
| axe violation groups | 644 | 0 |
| `label-content-name-mismatch` nodes | 1704 | 0 |
| `color-contrast` nodes | 998 | 0 |
| `aria-allowed-role` nodes | 368 | 0 |
| Heading/landmark/title/link/table violations | 44 | 0 |
| Non-inline targets < 24×24 px | 35 | 0 |
| Keyboard-only walkthrough checks | — | 10/10 pass |

## What changed

**Semantics and names.** `src/components/Header.astro` search link now includes
the visible `⌘K` in its accessible name; `src/components/ToolsList/ToolItem.jsx`
and `ToolRating.tsx` expose their content instead of overriding it with a
partial `aria-label`; `src/components/Search/SearchResultItem.tsx` no longer hides
the date; `src/layouts/BlogArticle.astro` uses `<ul><li><a>` for share links
instead of `role="listitem"` on anchors. The homepage has an `<h1>`,
`src/pages/glossary.astro` no longer nests `<main>`, `src/pages/about.astro`
and demo panels use valid heading levels, and four bare draft pages now use
`BlogArticle.astro`. Broken markdown (empty `<a>`, malformed `<table>`,
repeated `#` headings) was repaired.

**Contrast.** `src/styles/global.css` overrides Astro's baked `#6A737D`
code-comment colour with `#9AA5B1` (5.86:1 on `#24292E`), fixes
`--color-destructive` for both themes (6.22:1 light, 7.18:1 dark), and adds
`--color-control-border` (≥ 3:1 non-text contrast) for interactive control
boundaries. `glossary.astro` uses `dark:prose-invert`, and the note-taking
article's hardcoded colour classes were replaced with theme tokens.

**Keyboard and focus.**
- `src/components/HeaderNav/MobileMenu.jsx` uses `role="dialog" aria-modal="true"`
  with `src/hooks/useModalFocus.ts` and pure `src/utils/focusCycle.ts`: focus
  moves in, Tab/Shift+Tab cycles inside, Escape closes, and focus returns to the
  hamburger.
- All global shortcuts are handled once in
  `src/scripts/keyboardShortcuts.ts` / `navigationHandler.ts`, reading the
  Keyboard Navigation preference per keypress and ignoring keys while typing.
- `src/utils/accessibilityManager.ts` creates its live announcer lazily, honours
  preference changes at runtime, deduplicates skip-link handlers, and no longer
  traps focus during view transitions. `accessibilityInitializer.ts` no longer
  duplicates skip-link scrolling with smooth behaviour.
- `AccessibilityControls.tsx` uses stable names with `aria-pressed`, icons are
  `aria-hidden`, and the shortcut list matches runtime behaviour.
- `PWAErrorBoundary.tsx` "Dismiss error" actually dismisses, announces with
  `role="alert"`, and exposes `aria-expanded`/`aria-controls` on details.
  `UpdateNotification.tsx` keeps a persistent `role="status"` region and moves
  focus before unmounting. Error fallbacks use theme tokens and
  `aria-disabled` instead of dropping focus.
- `src/components/ArticlesList.astro` hands focus to the first newly loaded
  article when "More articles" disappears. `SearchContainer.tsx` no longer
  autofocuses on mount, avoiding a race with transition focus management.
- Demo panels use `<h2>`, 24×24 checkboxes and summaries, and a valid
  `<div role="log"><ol>` structure.

## Verification

- `npm run test`: 51 suites, 491 tests passed (including new tests for
  `focusCycle`, `useModalFocus`, `keyboardShortcuts`, and
  `accessibilityPreferences`).
- `npm run lint`: 0 errors (23 pre-existing warnings outside this change).
- `npm run check`: 0 errors across 320 files.
- `npm run validate:blog-seo`: 0 errors, 0 warnings across 47 posts.
- `ASTRO_TELEMETRY_DISABLED=1 XDG_CONFIG_HOME=/tmp npm run build`: 85 pages,
  internal links valid.
- `npm run audit:a11y`: 0 violations across 186 page/theme combinations;
  10/10 keyboard-only browser checks passed.

## Architecture review

Pure rules (`shortcutAction`, `isReducedMotionEnabled`, `cycleFocus`,
`isFocusableControl`, `toggleVariant`, `wrapperClassName`) take values and
return values with no framework or I/O imports. Effects live in
`createKeyboardShortcuts`, `useModalFocus`, `AccessibilityManager`, and the
audit scripts with injected dependencies. React holds state and wires these
pieces. Preference storage uses one shared key
(`ACCESSIBILITY_PREFERENCES_KEY`), so the control panel, shortcuts, view
transitions, theme, and tests cannot drift.
