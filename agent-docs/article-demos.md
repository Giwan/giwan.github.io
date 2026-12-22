# Article Demos and Runnable Examples

Companion pages must practice what the article preaches. A demo that explains
pure functions and factories while its own React component holds timers, refs,
and inline rules contradicts the article and readers notice.

## Decision for new articles

Every article plan must decide whether to ship a companion demo at
`/blog/<slug>/demo/` as an MDX page (`index.mdx`) with a React island, and
record the reason when declining. Articles that teach a runnable technique,
algorithm, state model, or testing strategy should include one so readers can
exercise the exact logic and run its scenarios in the browser. Narrative,
opinion, and release-notes articles can skip it.

An included demo follows the rules below. Its `index.mdx` uses `createdDate`
and `status: "draft"` only (rule 8), and the article links to it with a
trailing slash.

## Rules

1. **One canonical logic module.** Put the implementation in a plain `.ts` file
   next to the article with no React imports. The demo, the tests, and the
   downloadable files all use that one module. Never retype article code into a
   demo.

2. **Pure functions for derivation and transitions.** Data shown in tables and
   charts comes from pure helpers (`_chartData.ts`, `describeTransition`,
   `totalItems`), not from JSX expressions or component-local computations.
   Reducers are pure; timestamps and other impure values arrive as action
   payloads.

3. **Factories own side effects.** Timers, fake APIs, logging, and other
   effects live in factory functions with injected dependencies (scheduler,
   delay function, callbacks). The component calls the factory; it never
   creates timers or mutates server counters.

4. **The top-level component is wiring.** It owns one reducer or a couple of
   stable hooks, memoised factories, and small handlers. No `useRef` mirrors,
   no imperative cleanup beyond calling the factory's cancel method, no
   business rules inline. Presentational children take plain props. If a file
   approaches 100 lines, split it.

5. **Charts are presentational.** Compute rows/scales in a pure module; keep
   SVG geometry in a small drawing component. Put the visually hidden data
   table in its own component. Both charts use the same `var(--color-*)`
   tokens for SVG and legend swatches.

6. **Test every pure module.** Co-locate `*.test.ts` files. Share scenarios
   between Jest (`test.each`) and any in-browser test panel through one
   scenario table so the two cannot drift.

7. **Downloads come from canonical source.** Use an Astro endpoint with Vite
   `?raw` imports so served files are the exact tested files. Static hosting
   does not preserve `Content-Disposition`, so links must use the `download`
   attribute with an explicit filename. Endpoint files are emitted without an
   extension: link to `/demo/basket`, not `/demo/basket/`.

8. **Keep nested demos out of blog indexes.** A demo `index.mdx` below a post
   directory uses `createdDate` only (no `pubDate`/`published`) and
   `status: "draft"`, otherwise RSS, search data, the article list, and the
   masthead count treat it as a published post. All internal links need a
   trailing slash because `trailingSlash: 'always'`.

9. **Accessibility is not optional.** Label controls; use `aria-live` for logs
   and status, `role="alert"` for errors, and `role="img"` plus `aria-label`
   and a hidden data table for every chart. The hidden table must describe the
   same data the chart draws. Use the editorial accent (`--color-editorial`,
   `text-editorial`, `bg-editorial`/`text-editorial-foreground`) for error and
   failure indicators: the destructive red is too dark to read in dark mode.

10. **Structured events, never parsed labels.** If a chart or panel needs to
    know what happened, store a typed `kind` and `productId` on the log entry
    derived by a pure function. Never regex a human-readable label. It will
    silently stop matching when the wording changes.

## Verification

Run `npm run test`, `npm run lint`, `npm run validate:blog-seo`, and a build
with `ASTRO_TELEMETRY_DISABLED=1 XDG_CONFIG_HOME=/tmp npm run build`. Confirm
the demo and download routes return 200 from a local static server (`python3
-m http.server` in `docs/`). Check that the demo URL does not appear in
`docs/rss.xml`, `src/cache/searchData.js`, or the homepage.

## Anti-patterns from the basket demo

| First attempt | Corrected form |
| --- | --- |
| `useBasketDemo` with five `useState`, five `useRef`, effects, inline timers | `useReducer` + `createSimulatedApi` with injected scheduler |
| Controller logging wrapper with a state snapshot ref | Pure `describeTransition(before, after)` in the reducer |
| One 76-line `StackedBar` doing derivation, geometry, legend, table | Pure `_chartData.ts` + four small presentational components |
| One 112-line `TimelineChart` deriving data inline and parsing log-label strings to find failures | Pure `_timelineData.ts`, four presentational children, and a typed `kind`/`productId` on each log entry |
| Failure markers that can never render because the chart matches an obsolete label format | Derive structured event kinds with a pure function from the before/after state |
| Pass/fail totals computed with three inline `reduce`/`filter` passes in JSX | Pure `summarizeRuns`/`runPassed` helpers with tests |
| Cap guard and in-flight bookkeeping inside a top-level component handler | `createDemoActions` factory with an injected `add`, `dispatch`, and basket |
| Hidden data table missing the chart's initial snapshot | Derive the table from the same model the chart draws |
| Download files copied into `public/` or read at runtime from `import.meta.url` | `?raw` imports in an Astro endpoint |
| Demo link without trailing slash | `/blog/<slug>/demo/` everywhere |
