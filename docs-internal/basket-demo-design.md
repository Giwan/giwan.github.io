# Basket Demo Design

Date: 2026-12-11

## Goal

Add a sibling demo page to the factory/pure functions article that proves the
ideas with runnable code, real tests, and charts, and lets readers download the
exact files used by both the tests and the demo.

## Decisions

- Placement: `/blog/2026-12-10-factory-functions-pure-functions/demo/`
- Interactivity: full simulator with manual Add controls, latency preset,
  fail-next toggle, a race button, and reset.
- Downloads: Astro endpoint serving canonical source embedded at build time via
  Vite `?raw` imports, not copied files, so downloads cannot drift.
- Charts: hand-rolled inline SVG, no new dependency.
- The demo MDX has `createdDate` only (no `pubDate`/`published`) and
  `status: "draft"` so site-wide blog globs, RSS, and the article list do not
  treat it as a published post.

## Files

Under `src/pages/blog/2026-12-10-factory-functions-pure-functions/`:

- `_basket.ts`: canonical implementation from the article (no React imports).
- `_basket.scenarios.ts`: named scenarios with steps and expected values. Single
  source of truth for Jest and the browser test panel.
- `_basket.test.ts`: `test.each` over the scenarios plus edge cases.
- `demo/index.mdx`: page with frontmatter, prose, hydrated demo, downloads.
- `demo/_BasketDemo.tsx`: wiring only, with `useReducer`, three memoised
  factories, and small handlers. No refs, effects beyond unmount cleanup, or
  inline rules.
- `demo/_simulation.ts`: pure `demoReducer` and `describeTransition` producing
  structured event kinds (`kind`/`productId`), not parsed label strings.
- `demo/_simulatedApi.ts`: `createSimulatedApi`, a factory owning timers and
  server truth with injected scheduler, delay function, and failure callback.
- `demo/_demoActions.ts`: `createDemoActions` and the pure `canAddTwice` cap
  read. The component forwards its handlers as props.
- `demo/_simulation.test.ts`, `_chartData.test.ts`, `_timelineData.test.ts`,
  `_logFormat.test.ts`, `_testSummary.test.ts`: co-located tests.
- `demo/_Controls.tsx`, `_StatePanel.tsx`, `_TransitionLog.tsx`,
  `_TimelineChart.tsx`, `_StackedBar.tsx`, `_TestPanel.tsx`, `_types.ts`.
- `demo/[file].ts`: static endpoint with attachment responses for the four
  downloadable files.

The article gained one link to the demo. Its code snippets were unchanged.

## Data flow

- `createBasketController` is constructed with an `apply` that dispatches a
  pure transition action to `demoReducer`. The reducer snapshots the resulting
  state and describes the change with a pure `describeTransition`.
- `createSimulatedApi` owns timers, latency, and server quantities behind an
  injected scheduler; the component only calls it. Cleanup on unmount.
- "Race two banana adds" shows `releasePending` keeping a displayed quantity of
  2 when two same-product responses resolve in order.
- Add buttons disable on `!canAdd(state, id)` (quantity-cap fix).
- Panels: state, transition log, timeline chart, stacked bar, browser tests.

## Accessibility

- Buttons with labels, `aria-live="polite"` log, `role="alert"` error.
- SVGs with `role="img"`, `aria-label`, and visually hidden data tables.
- Download links use the `download` attribute with explicit filenames because
  static hosting does not preserve response headers.

## Verification

- `npm run test`: 21 suites, 120 tests pass.
- `npx tsc --noEmit -p tsconfig.json`: no errors in demo files.
- Full audit against `agent-docs/article-demos.md` completed; all violations
  fixed (structured log kinds, pure timeline/test-summary helpers, small
  presentational children, trailing-slash article links).
- `npm run build` with `ASTRO_TELEMETRY_DISABLED=1 XDG_CONFIG_HOME=/tmp`: 81 pages.
- `npm run lint`: 0 errors; no new warnings from demo files.
- `npm run validate:blog-seo`: article still has 0 issues.
- Static server check: demo page and download endpoints return 200.
