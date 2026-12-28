# WCAG 2.2 AA & Keyboard-Only Compliance Plan

## Audit baseline (Dec 2026)

Automated audit (`node scripts/a11y-audit.mjs`) over all 85 built pages × 2 themes
using axe-core (WCAG 2.2 A/AA + best-practice), plus a manual source review:

| Finding | Volume | Root cause |
| --- | --- | --- |
| `label-content-name-mismatch` | 1704 | `ToolItem` `aria-label` omits visible "Read More →"; header search `aria-label` omits visible "⌘K"; `SearchResultItem` omits date |
| `color-contrast` | 998 | Inline `#6A737D` comments on `#24292e` code background; `glossary.astro` `.prose` without `dark:prose-invert`; hardcoded Tailwind colors in one article; `--color-destructive` fails in dark mode |
| `aria-allowed-role` | 368 | `role="listitem"` placed on `<a>` in `BlogArticle.astro` share links |
| `small-targets` (2.5.8) | 2520 raw / ~35 non-inline | Footer/TOC link lists, `<summary>`, checkboxes, small buttons, icon-only buttons |
| `region`/`document-title`/`html-has-lang`/`landmark-one-main`/`page-has-heading-one` | 8 each | 4 drafts built without a layout; `/404` static-server path; glossary nested `<main>`; homepage missing `<h1>` |
| `heading-order` | 18 | `about.astro` h3-first, demo panel h3-first, two markdown files skipping heading levels |
| `link-name`, `empty-table-header`, `listitem` | 2 each | Empty `<a alt="...">`, empty `<th>`, `<li>` inside `role="log"` |
| Critical keyboard defects | — | Mobile menu lacks dialog semantics/Escape/focus trap/restore; accessibility preference toggles do not take effect at runtime; focus trap during view transitions; `PWAErrorBoundary` "Dismiss error" retries; global shortcuts fire while typing; duplicate skip-link handlers ignore reduced motion; focus lost on dynamic control removal |

## Architecture review (project's five rules)

1. **Pure functions for rules**: contrast-ratio calculations, shortcut eligibility
   (`isTypingIn`, `areShortcutsEnabled`), accessible-name derivation, focus-target
   selection, and menu focus-cycle steps live in pure modules (`src/utils/`,
   `src/scripts/`) tested against values.
2. **Injected-dependency factories for effects**: the keyboard handler factory,
   focus-restore controller, and audit runner take `document`/`root`/`readPreferences`
   as injected dependencies so failure and ordering paths are testable as call logs.
3. **Framework in the shell**: React components hold state and wire factories;
   pure rules never import React.
4. **Unrepresentable invalid states**: a discriminated `MenuFocusState` and
   `A11yPreferences` snapshots stop mutually exclusive open/closed states.
5. **Requirements-level tests**: assert counts, Escape/focus outcomes, and
   out-of-order preference toggles rather than private helper calls.

## Phases

1. **Shell, semantics, landmarks, headings, targets**
   - Add homepage `<h1>`, fix heading levels in `about.astro`, demos, markdown.
   - Replace `role="listitem"` links with `<ul><li><a>`, remove nested `<main>`.
   - Fix accessible names on header search link, tool cards, search results.
   - Ensure standalone links/buttons/checkboxes/summaries meet 24×24 px.
   - Give bare drafts a layout; fix empty `<a>` and `<th>`; add `tabindex="-1"` to `<main>`.
2. **Color contrast and non-text contrast**
   - Override baked `#6A737D` code-comment color with `#9AA5B1` (5.86:1).
   - Fix `--color-destructive` / `--color-destructive-foreground` for both themes.
   - Introduce `--color-control-border` (≥3:1) for interactive control boundaries.
   - Replace hardcoded colors in `glossary.astro` and the note-taking article with tokens.
   - Convert `UpdateNotification` to theme tokens.
3. **Keyboard and focus management**
   - Mobile menu: `role="dialog" aria-modal="true"`, initial focus, Tab cycle, Escape, focus restore.
   - Consolidate all keyboard shortcuts in `src/scripts/`, reading preferences per keypress;
     guard modifier shortcuts while typing and respect the Keyboard Navigation switch.
   - Remove transition focus trap; keep focus predictable on `astro:after-swap`.
   - Lazy announcer + runtime preference toggles in `accessibilityManager`.
   - Fix `PWAErrorBoundary`, `UpdateNotification`, error fallbacks, `AccessibilityControls`
     toggle names, `LoadingSpinner`, `Pagination`, `ToolItem`, `ThemeToggle`, `SearchContainer`.
4. **Verification and regression harness**
   - Keep `scripts/a11y-audit.mjs` as `npm run audit:a11y`.
   - Add unit tests for new pure rules and keyboard/focus behaviors.
   - Re-run axe over all pages/themes, `npm run test`, `lint`, `check`, `build`,
     `validate:blog-seo`, and a keyboard-only Puppeteer walkthrough of key flows.

## Success criteria

- 0 axe-core WCAG 2.2 A/AA violations on all built pages in light and dark themes.
- 0 non-inline targets below 24×24 px; focus visible on every reachable control.
- Escape closes every overlay; focus returns to its trigger; no keyboard traps.
- All shortcuts respect the Keyboard Navigation switch and never fire while typing.
