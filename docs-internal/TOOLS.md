# Tools directory

The tools catalog lives in one keyed map at `src/data/tools.ts`, enforced by
`npm run validate:tools` in CI. This document owns the schema, categorization
rules, commands, and maintenance cadence. Legacy tool documents carry obsolete
banners and point here.

## Catalog schema

`TTool` in `src/types/tools.d.ts` defines the shape of every entry:

| Field | Type | Rule |
| --- | --- | --- |
| Catalog key | `string` | Must equal `slugFromUrl(tool.url)` from `src/utils/tools/domain.ts`; unique by construction in the object literal |
| `title` | `string` | Non-empty and unique across the catalog |
| `url` | `string` | Canonical HTTP or HTTPS URL, unique across the catalog |
| `description` | `string` | At least 20 characters |
| `pricing` | `TPricing` | `{ kind: "free" }` or `{ kind: "paid", amount: number, currency: "USD" \| "EUR" \| "GBP" }` with `amount > 0` |
| `category` | `TCategory` | One of the 11 values in `subCategories` (`src/data/categories.ts`) |
| `labels` | `TLabel[]` | 1 to 5 unique values from `src/data/labels.ts` |
| `rating` | `TRating?` | Whole number from 1 to 5; leave out for unrated tools |
| `lastVerified` | `string?` | Past or current ISO date (`YYYY-MM-DD`) |

A paid entry cannot omit its currency, and a free entry carries no price. The
catalog key is derived from the canonical URL, so adding the same URL twice
produces a duplicate object key. JavaScript keeps only the last of two equal
keys, so the ESLint `no-dupe-keys` rule catches this case before the catalog
loads; both `validate:tools` commands run it first.

Set `lastVerified` only after the URL audit reports the entry as `ok`, or after
checking the page by hand. Leave it out otherwise, so `npm run tools:freshness`
lists the entry as never verified. An `ok` status proves only that the
URL responds: shut-down products often keep a farewell page or redirect to a
successor, so check that the product is still offered before keeping an entry. The schema has no `dateAdded` field because
no provenance exists for the existing entries.

## Ratings

`rating` is an editorial score set by hand in `src/data/tools.ts`. Every tools
page lists the highest rated tools first and unrated tools last; tools with
equal ratings keep their catalog order. Rated cards show stars and unrated cards
show none, so a missing rating never reads as a low score.

## Categories and labels

`subCategories` in `src/data/categories.ts` defines 11 categories. `categoriesList`
adds `"all"` for the category navigation. Each tool belongs to exactly one
primary category, chosen by its main function. Category routes are generated
from `categoriesList` excluding `"all"` at `src/pages/tools/[category].astro`;
category links are URL-encoded in `src/components/Categories/CategoryItem.tsx`,
and `"all"` points to `/tools/`. `getStaticPaths` passes the raw category name
because Astro encodes it. When a category is removed or renamed, add a redirect
from its old URL in `astro.config.ts`.

Labels are predefined strings in `src/data/labels.ts`. Add a label there before
using it, keep 2 to 5 labels per tool, and remove unused labels when entries are
removed.

## Code shape

Pure modules under `src/utils/tools/` hold the domain rules and take values:

- `domain.ts` derives slugs, pricing text, and aria labels, and sorts tools by rating.
- `validation.ts` validates one tool and the whole catalog, including duplicate
  titles, URLs, categories, labels, pricing, and verification dates.
- `freshness.ts` classifies tools by verification age against an injected `now`.
- `pool.ts` bounds concurrency for async work.
- `audit.ts` exports `createUrlAuditor`, a factory with injected `fetchUrl`,
  `now`, `writeReport`, and `log` dependencies. It retries every
  failed HEAD request once with GET, and classifies a final 401, 403, 405, or
  429 as "inconclusive".

`scripts/tools-cli.ts` is the shell. It is the only layer that imports `fs`,
`fetch`, and `Date`, and it wires real dependencies into the pure modules and
factory. Tests inject fakes and assert call logs without network or disk access.

## Commands

| Command | Effect |
| --- | --- |
| `npm run validate:tools` | Checks for duplicate keys, validates all entries, and exits non-zero on errors |
| `npm run validate:tools:quick` | Same validation with one-line summary |
| `npm run validate:tools:urls` | Runs the URL auditor over all entries and writes `scripts/reports/audit-report.json` |
| `npm run audit:tools` | Alias for `validate:tools:urls` |
| `npm run tools:freshness` | Writes `scripts/reports/freshness-report.json` |
| `npm run maintenance:status` | Shows due maintenance schedules |
| `npm run maintenance:checklist -- <task>` | Prints the checklist for `weekly`, `monthly`, `quarterly`, or `annual` |
| `npm run maintenance:complete -- <task>` | Records a task completion in `scripts/maintenance-history.json` |

The `--` separator is required so npm forwards `<task>` to
`scripts/maintenance-scheduler.js`. Generated reports under `scripts/reports/`
are gitignored and regenerated on demand.

## Maintenance cadence

`.github/workflows/deploy.yml` runs `npm run validate:tools` before the build,
and `.husky/pre-commit` runs `npm run validate:tools:quick`. Enable the local
hook once with `git config core.hooksPath .husky`.

`scripts/maintenance-scheduler.js` tracks weekly, monthly, quarterly, and annual
reviews. Weekly work runs quick validation and reviews feedback. Monthly work
runs `npm run validate:tools:urls` and `npm run tools:freshness`, then updates
stale entries. Quarterly and annual work reviews category balance, labels, and
the schema itself.

## Verification

Run `npm run validate:tools`, `npm test`, `npm run lint`, and `npm run build`
after changing catalog data, types, validation rules, or the tools UI.
