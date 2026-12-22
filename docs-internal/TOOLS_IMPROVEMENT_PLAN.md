# Plan to improve the tools directory

The tools directory has real TypeScript validators and 187 entries, but the npm
scripts run a string-matching stub that cannot fail on bad data. This plan makes
the existing validator the single CI gate, removes six duplicate entries,
restores metadata that the UI and freshness tracker already expect, and reduces
four overlapping documentation sets to one.

Claims in "Measured state" were reproduced on commit `5a0fdf1d` by loading
`src/data/tools.ts` and the TypeScript validators through the installed
TypeScript compiler. Sections under "Proposed changes" are recommendations, not
shipped behavior.

## Measured state

### Data and schema

`src/data/tools.ts:18-34` combines 15 category files, and
`src/data/categories.ts:2-18` defines 15 `subCategories` plus four extra
categories in the default export. The catalog has 187 tools, confirmed by 187
`aria-label="Visit ..."` cards in the built `docs/tools/all/index.html`.

| Finding | Evidence |
| --- | --- |
| 6 exact duplicate entries (title and URL) | `validateAllToolConsistency` over the 15 data files: Notion, Miro, Cursor, Zed, Supabase, PlanetScale |
| 1 URL-only duplicate | `ideAgentTools.ts:8` ChatGPT and `searchTools.ts:15-22` entry for `https://chat.openai.com/` |
| 0 of 187 entries have `dateAdded` or `lastVerified` | Field count on compiled `src/data/tools.ts` |
| 2 of 187 entries set `currency`, with mixed casing | `writingTools.ts:79` `"usd"` and `ideAgentTools.ts:21` `"USD"` |
| Price contradicts description | `searchTools.ts:18-19` says "Free to use but requires signup" and sets `price: 1`; `searchTools.ts:27` sets `price: 1` with no pricing explanation |
| Category skew | `IDE & Agents` 35, `Design` 28, `Developer` 26, versus `Social` 1, `Data` 1, `Wireframe` 1, `Search` 3 |
| Dead category export | `categories.ts:22-30` adds `NOTES`, `EMAIL`, `MARKETING`, `PRODUCTIVITY` with zero tools and no consumers |

Both `TTool` (`src/types/tools.d.ts:1-10`) and `ToolItem.jsx:104-108,156-160`
treat pricing as one number plus an optional currency, so paid tools without a
`currency` field render a bare number after `$`, and tiered plans have no
representation. `src/data/labels.ts` defines 108 labels; 9 are unused and 32
appear only once. The `/* Todo: */` block in `src/data/tools.ts:38-69` already
includes 3 catalog entries: `readme.com`, `fly.io`, and `remix.run`.

### Validation and tests

`scripts/validate-tools.js:57-108` checks only that each file contains the
strings `export default`, `TTool`, `title:`, `url:`, and `description:`, then
counts `title:` occurrences. `npm run validate:tools:quick` therefore reports
`~187` tools and passes on the duplicated catalog. Line 27 handles `--quick`
only, so `npm run validate:tools:urls` (`package.json:26`) silently ignores
`--urls` and produces the same output as `npm run validate:tools`.

The real validators in `src/utils/toolValidation.ts` and
`src/utils/toolConsistencyChecks.ts` are covered by
`src/utils/__tests__/toolValidation.test.ts`, but no npm script or workflow
imports them. `validateToolArray` returns 0 errors and 0 warnings on the real
catalog because it does not check duplicates. `validateAllToolConsistency`
returns `hasErrors: true` on the same catalog, reporting 6 exact duplicates,
6 title duplicates, and 7 URL duplicates. The only test over the real catalog,
`src/utils/helpers/__test__/filteringIntegration.spec.ts`, checks required
properties and category coverage but not duplicates, prices, currencies, or
dates.

`.github/workflows/deploy.yml:40-44` runs `npm run build:pwa` and `npm test`.
No workflow runs tool validation. `.husky/` contains only the `_` helper, so
there is no pre-commit validation hook.

### Maintenance scripts and reports

The maintenance scripts use four independent file registries. Two of them are
out of sync with the data directory, and URL checking is implemented twice:

- `scripts/audit-tools.js:20-31` lists 10 files and omits `ideAgentTools.ts`,
  `hostingTools.ts`, `frameworkTools.ts`, `testingTools.ts`, and
  `monitoringTools.ts`, so 89 of 187 tools are never audited. Its regex at
  `audit-tools.js:96,104` truncates decimal prices (`9.99` to `9`) and breaks on
  template-literal descriptions containing quotes. It uses HEAD requests only
  (`audit-tools.js:51`), which `scripts/cleanup-summary.md:40-46` already
  records as a source of 403 and 405 false positives.
- `scripts/tool-freshness-tracker.js:17-33` references deleted
  `src/data/aiMlTools.ts` and omits `ideAgentTools.ts`, reading 152 of 187
  tools. Its output, `scripts/freshness-report.json`, is dated `2025-12-24`,
  lists 164 tools, and marks all of them "Never verified".
- `scripts/audit-report.json` is dated `2026-03-31`, lists 98 tools, and still
  reports HEAD-request 405 and 403 results as inaccessible.
- `src/utils/toolValidation.ts:199-279` contains a second HEAD-only URL checker
  with a different timeout and user agent, so URL check logic is duplicated.
- `package.json:31-32` passes no `<task>` argument to
  `scripts/maintenance-scheduler.js`, which requires one. Documented calls such
  as `npm run maintenance:checklist weekly` print the task list instead of the
  checklist. `scripts/maintenance-history.json` does not exist until the first
  `complete` call.

### Documentation drift

- `docs-internal/TOOLS_DOCUMENTATION.md:32-46` lists `aiMlTools.ts` and "AI & ML",
  and states at line 436 that the catalog has about 164 tools.
- `src/utils/README.md:24-26,119` claims `validate:tools` performs duplicate
  detection and `validate:tools:urls` checks URLs, and shows a 164-tool sample.
- `.kiro/specs/tools-system-enhancement/tasks.md` leaves automated
  data-integrity tests (6.3) and responsive testing (7.3) unchecked while
  marking 6.1 and 6.2 complete despite the TS validators being unwired. It also
  specifies `aiMlTools.ts` and `dateAdded`/`lastVerified` population.
- `docs-internal/TOOLS_MAINTENANCE_PROCEDURES.md:118,301-318`,
  `scripts/README.md:41`, and `scripts/maintenance-scheduler.js:45` document or
  call commands absent from `package.json`: `report:accessibility`,
  `check:duplicates`, `update:verification-dates`, `report:maintenance`,
  `cleanup:deprecated`, and `check:urls`. `scripts/README.md:133-158` shows CI
  steps that no `.github/workflows/*.yml` contains.

### Runtime behavior

`src/components/ToolsList/ToolsList.jsx:9` uses `tool.url` as the React key, so
duplicate entries produce duplicate keys. `src/utils/helpers/filteredList.ts:12-13`
matches categories with an unanchored case-insensitive regex instead of exact
equality, so any future category name that is a substring of another will
cross-match. `src/components/ToolsList/ToolItem.jsx:93-103` computes "New" and
"Popular" badges from `dateAdded` and labels `popular`/`trending`/`recommended`,
none of which exist in the catalog or `src/data/labels.ts`, so both badges are
dead. `ToolItem.jsx:104-108,158` concatenates `${tool.currency || "$"}${tool.price}`
without a separator, rendering "Rate: usd30" and "Rate: USD10" in the built
page. `src/components/Categories/CategoryItem.tsx:15` builds
`/tools/${c}/` without encoding, producing `/tools/IDE & Agents/`, and
`src/pages/tools/index.astro` plus `src/pages/tools/[category].astro` render
the same 187 cards at `/tools/` and `/tools/all/`.

## Proposed changes

Shape first, gates second. Each change removes a failure mode from the code
shape so a CI check confirms the invariant instead of hunting for it. The shape
rules come from `src/pages/blog/2026-12-10-factory-functions-pure-functions/index.md:358-414`.

### 1. Make invalid catalog states unrepresentable

1. Replace the 15 `*Tools.ts` category files with one canonical catalog in
   `src/data/tools.ts`, keyed by a slug derived from the canonical URL:
   `Record<ToolSlug, TTool>`. The four hardcoded file registries in the scripts
   disappear because there is one source of truth, and category pages filter
   `Object.values(tools)` by exact category.
2. Change `TTool` (`src/types/tools.d.ts:1-10`) so `pricing` is a discriminated
   union: `{ kind: "free" }` or `{ kind: "paid", amount: number, currency:
   CurrencyCode }`. A paid tool cannot omit its currency, and a tool cannot
   carry a contradictory free description and paid price without an explicit
   paid tier. Normalize `currency` to uppercase ISO 4217 and fix
   `searchTools.ts:18-19,27`.
3. Remove the 6 exact duplicates and the `ChatGPT` URL duplicate during
   migration, assigning one primary category per tool. Because the catalog key
   is the URL slug, a duplicate URL cannot be added again.
4. Choose one metadata policy: either backfill `dateAdded` and `lastVerified`
   with defensible ISO dates, or remove both fields and delete the "New" badge
   (`src/components/ToolsList/ToolItem.jsx:93-97`) and
   `scripts/tool-freshness-tracker.js`. Use the audit date for a one-time
   `lastVerified` rather than inventing `dateAdded`.
5. Resolve the 1-entry categories (`Social`, `Data`, `Wireframe`), remove the
   dead `categories.ts:22-30` export, prune the 9 unused labels, and resolve
   the dead exports in `src/data/acronyms.ts:59-63` against the glossary claim
   in `src/pages/glossary.astro:53`.

### 2. Put domain rules in pure functions

6. Extract `isNewTool`, `isPopularTool`, `getPricingInfo`, and `formatAriaLabel`
   from `src/components/ToolsList/ToolItem.jsx:92-114` into a framework-free
   module such as `src/utils/tools/domain.ts`, adapted to the `pricing` union.
   Each rule takes values such as `(tool, now)` and returns a value. None of
   them import React, call `Date.now()` internally, or perform I/O.
7. Test those rules against boundary values without mounting React: 29, 30,
   and 31 days for the "New" badge, free versus paid with ISO currency, exact
   price formatting, and exact aria text. Remove the dead "Popular" check or
   define and apply real labels.
8. Change `filteredList` (`src/utils/helpers/filteredList.ts:12-13`) to exact
   category equality, URL-encode category params in `CategoryItem.tsx:15`, and
   remove the duplicate `/tools/all/` route or redirect it to `/tools/`.

### 3. Put orchestration in factories with injected dependencies

9. Keep validation pure: `validateToolEntry`, `validateToolArray`,
   `validateAllToolConsistency`, and `detectDuplicateTools` take catalog values
   and return result values. Replace `scripts/validate-tools.js` with a thin
   CLI that reads the canonical catalog, calls those validators, and exits
   non-zero on errors. `--quick` runs structural checks; `--urls` runs the URL
   auditor.
10. Build the URL auditor and freshness checker as factories taking injected
    `{ fetchUrl, now, writeReport, log }` dependencies, so the CLI is the only
    layer that imports `fs` and `fetch`. Retry once, fall back from HEAD to GET
    on 403 and 405, follow redirects, cap concurrency, and classify 403 and 405
    as "inconclusive". Delete the duplicate HEAD implementation in
    `src/utils/toolValidation.ts:199-279`.
11. Test orchestration with fakes and log assertions instead of network mocks,
    matching `createBasketController` and `createBasketAdd` in
    `index.md:250-299`: assert the sequence of URL checks, retry decisions, and
    freshness classifications for a fixed `now`.
12. Fix `package.json:31-32` to pass `<task>` through to
    `scripts/maintenance-scheduler.js`, move generated reports out of version
    control or regenerate them, and mark `scripts/cleanup-summary.md` obsolete.

### 4. Keep CI as a guard, not the fix

13. Add `npm run validate:tools` to `.github/workflows/deploy.yml` before
    `build:pwa`, and wire `npm run validate:tools:quick` into
    `.husky/pre-commit` once Husky is initialized. CI confirms that the shape
    holds; it does not replace the shape changes above.
14. Add a Jest data-integrity test over the canonical catalog asserting unique
    slugs and titles, valid categories, predefined labels, and pricing union
    validity, so `npm test` enforces the invariants without a DOM.
15. Replace `docs-internal/TOOLS_DOCUMENTATION.md`,
    `docs-internal/TOOLS_MAINTENANCE_PROCEDURES.md`, `scripts/README.md`, and
    `src/utils/README.md` with one normative `docs-internal/TOOLS.md` that
    states the schema, category rules, label rules, maintenance cadence, and
    exact `package.json` commands. Add an obsolete banner to the superseded
    files and to `.kiro/specs/tools-system-enhancement/` pointing to the new
    owner instead of deleting them.

## Verification

- `npm run validate:tools` passes on the cleaned catalog and fails when given a
  temporary duplicate slug, invalid category, missing required field, or
  malformed URL.
- `npm run validate:tools:urls` runs the URL auditor over the full catalog and
  produces a report distinct from `validate:tools`.
- `npm run maintenance:checklist -- weekly` prints the weekly checklist.
- Pure domain rule tests pass with boundary values and no React mount.
- Factory scenario tests pass with injected fakes, asserting call logs without
  network or filesystem access.
- `npm test` passes, including the new catalog integrity test.
- `npm run build` passes.
- `.github/workflows/deploy.yml` includes the validation step.
- Every `npm run ...` command in `docs-internal/TOOLS.md` exists in
  `package.json` with matching arguments.

## Costs and risks

- Moving from 15 category files to one keyed catalog touches every tool entry
  and category route. Land the catalog migration and deduplication as one
  atomic change so validation stays meaningful throughout.
- The pricing union and keyed catalog remove 7 cards from category pages and
  require updating `ToolItem.jsx` and its tests in the same change.
- Backfilling dates without git evidence would fabricate history. Use the audit
  date for `lastVerified` and leave `dateAdded` absent unless provenance exists.
- External URL audits remain subject to bot blocking. Counting 403 and 405 as
  inconclusive avoids false removals at the cost of leaving some broken URLs
  undetected.
