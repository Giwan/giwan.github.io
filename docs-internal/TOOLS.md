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
| `pricing` | `TPricing` | `{ kind: "free" }`, `{ kind: "freemium" }`, or `{ kind: "paid", amount: number, currency: "USD" \| "EUR" \| "GBP" }` with `amount > 0`; see [Pricing](#pricing) |
| `category` | `TCategory` | One of the 12 values in `subCategories` (`src/data/categories.ts`) |
| `alsoIn` | `TCategory[]?` | Other categories that list the tool too; no repeats |
| `labels` | `TLabel[]` | 1 to 5 unique values from `src/data/labels.ts` |
| `europeanCountry` | `TEuropeanCountry?` | Country code from `src/data/countries.ts`; see [European tools](#european-tools) |
| `alternativeTo` | `string[]?` | 1 or 2 titles of non-European catalog tools; see [European tools](#european-tools) |
| `rating` | `TRating?` | `{ stars, reason }` with 1 to 5 whole `stars` and a `reason` of 20 to 90 characters; leave out for unrated tools |
| `lastVerified` | `string?` | Past or current ISO date (`YYYY-MM-DD`) |

A paid entry cannot omit its currency, and the other kinds carry no price. The
catalog key is derived from the canonical URL, so adding the same URL twice
produces a duplicate object key. JavaScript keeps only the last of two equal
keys, so the ESLint `no-dupe-keys` rule catches this case before the catalog
loads; both `validate:tools` commands run it first.

Set `lastVerified` only after the URL audit reports the entry as `ok`, or after
checking the page by hand. Leave it out otherwise, so `npm run tools:freshness`
lists the entry as never verified. An `ok` status proves only that the
URL responds: shut-down products often keep a farewell page or redirect to a
successor, so check that the product is still offered before keeping an entry.
The schema has no `dateAdded` field because no provenance exists for the
existing entries.

## Pricing

Choose `kind` from the vendor's own pricing page, for the product at the listed
URL:

| Kind | Meaning | Card shows |
| --- | --- | --- |
| `free` | Every feature is free, and the vendor sells no upgrade for it | "Free" badge |
| `freemium` | Free for as long as you like, with paid plans or extras | "Free plan" badge |
| `paid` | New users have to pay, even if there is a free trial | Lowest monthly price, or the one-time price |

A free trial does not make a tool `freemium`. A hosted product that charges is
`paid`, even when its source code is free to host yourself.

## Ratings

`rating` is an editorial score set by hand in `src/data/tools.ts`. Its `reason`
is one factual sentence that appears under the stars. Every tools page lists the
highest rated tools first and unrated tools last; tools with equal ratings keep
their catalog order. Rated cards show stars and unrated cards show none, so a
missing rating never reads as a low score.

## Categories and labels

`subCategories` in `src/data/categories.ts` defines 12 categories. `categoriesList`
adds `"all"` for the category navigation. Each tool has one main `category`,
chosen by its main function. `alsoIn` adds it to other category pages; `/tools/`
still lists it once. Three categories hold AI tools:

- **Agents (CLI)**: coding agents you can run from a terminal, even when they also
  have a web or desktop app.
- **IDE**: code editors, editor assistants, and browser app builders.
  An agent with its own desktop app for opening files and reviewing code changes
  also belongs here through `alsoIn`. An extension for someone else's editor is
  not enough.
- **Software**: general chat and search assistants, and apps that run AI models
  on your own computer.

`categoryPages` in the same file holds the URL slug, page title, and description
of each category. TypeScript rejects a category without an entry, and
`src/data/categories.test.ts` checks that titles and descriptions are unique and
fit search results. `src/pages/tools/[category].astro` generates one page per
slug, and `categoryPath` builds every link to them.

When a slug changes or a category is removed, add a redirect from its old URL in
`astro.config.ts`. Write the old path unencoded, because Astro encodes it. Do not
change only the letter case of a slug: on a case-insensitive disk the page and
its redirect would overwrite each other.

## Filter box

`/tools/` has a text filter that matches every typed word against the title,
description, category, labels, and price badge of a card. The cards are static
HTML with their search text in `data-tool-search`, so `src/scripts/toolFilter.ts`
only shows and hides them. Without JavaScript the box stays hidden and the full
list remains.

The article search on `/search/` works the same way. Both searches share:

- `src/components/SearchField/`: the field, the key hints, and the panel that
  appears when nothing matches.
- `src/utils/search/`: the matching rules, the key rules, and the `q` URL
  parameter that makes a search shareable.
- `src/scripts/searchShortcut.ts`: the `/` shortcut.

| Key | Where | Result |
| --- | --- | --- |
| `/` | Anywhere on the page, except in a text field | Focuses the field and selects its text |
| Down or Enter | In the field | Focuses the first result |
| Escape | In the field | Clears the search |

The Keyboard Navigation switch in the footer's accessibility panel turns `/` off.

Labels are predefined strings in `src/data/labels.ts`. Add a label there before
using it, keep 2 to 5 labels per tool, and remove unused labels when entries are
removed.

## European tools

Set `europeanCountry` when the maker is based and registered in Europe, and is
not part of a company from elsewhere. Investors from outside Europe do not
matter. For a tool made by one person, use the country where that person lives.
Leave the field out when sources disagree. The country of the maker says nothing
about where a tool stores data. Europe includes countries outside the EU, such
as Switzerland and the United Kingdom.

The field adds two labels to the card and the search text: "european" and the
country name, each with a flag. Do not write them in `labels`.

`/tools/european/` lists these tools by country. `src/pages/tools/european.astro`
builds it from `groupByCountry` in `src/utils/tools/domain.ts`, so a tool with
the field appears there without further changes.

`alternativeTo` adds a line such as "European alternative to Figma" to the card,
the search text, and the screen reader label. Name a tool only when both do the
same main job. A plain virtual server, for example, does not replace a platform
that deploys from Git. Validation rejects titles that are missing from the
catalog or belong to European tools.

A new country needs its name in `src/data/countries.ts` and its flag in
`src/components/ToolsList/Flag.tsx`. The type check fails without the flag.

## Code shape

Pure modules under `src/utils/tools/` hold the domain rules and take values:

- `domain.ts` derives slugs, pricing text, and aria labels, and sorts tools by rating.
- `validation.ts` validates one tool and the whole catalog, including duplicate
  titles, URLs, categories, labels, pricing, and verification dates.
- `filter.ts` builds the search text of a tool.
- `freshness.ts` classifies tools by verification age against an injected `now`.
- `pool.ts` bounds concurrency for async work.
- `audit.ts` exports `createUrlAuditor`, a factory with injected `fetchUrl`,
  `now`, `writeReport`, and `log` dependencies. It retries every
  failed HEAD request once with GET, and classifies a final 401, 403, 405, or
  429 as "inconclusive".
- `moved.ts` decides whether a redirect means that a listed URL has moved.
- `auditSummary.ts` turns an audit report into Markdown.
- `auditIssue.ts` exports `createIssueSync`, a factory that creates, updates, or
  closes the audit issue through injected GitHub calls.

`scripts/tools-cli.ts` is the shell, with the GitHub calls in
`scripts/github-issues.ts`. These are the only layers that use `fs`, `fetch`,
and the current date. The CLI wires real dependencies into the pure modules and
factory. Tests inject fakes and assert call logs without network or disk access.

## Commands

| Command | Effect |
| --- | --- |
| `npm run validate:tools` | Checks for duplicate keys, validates all entries, and exits non-zero on errors |
| `npm run validate:tools:quick` | Same validation with one-line summary |
| `npm run validate:tools:urls` | Runs the URL auditor over all entries and writes `audit-report.json` and `audit-summary.md` to `scripts/reports/` |
| `npm run audit:tools` | Alias for `validate:tools:urls` |
| `npm run tools:freshness` | Writes `scripts/reports/freshness-report.json` |
| `npm run maintenance:status` | Shows due maintenance schedules |
| `npm run maintenance:checklist -- <task>` | Prints the checklist for `weekly`, `monthly`, `quarterly`, or `annual` |
| `npm run maintenance:complete -- <task>` | Records a task completion in `scripts/maintenance-history.json` |

The `--` separator is required so npm forwards `<task>` to
`scripts/maintenance-scheduler.js`. Generated reports under `scripts/reports/`
are gitignored and regenerated on demand.

## Link audit

`.github/workflows/tools-audit.yml` checks every URL on the first day of each
month, and on demand from the Actions tab. It keeps one open issue named "Tools
catalog: links to review" and closes that issue when all links are fine.

| Status | Meaning | In the issue |
| --- | --- | --- |
| `ok` | The listed URL responds | No |
| `moved` | It redirects to another site, or a specific page redirects to another path | Yes |
| `broken` | It fails or returns an error, twice | Yes |
| `inconclusive` | The site blocks automated requests | No |

A home page that redirects within its own site counts as `ok`, because locale and
login redirects are normal. The workflow never edits the catalog. Open each page
first: a redirect can mean a new address, a new owner, or a retired product.

## Maintenance cadence

`.github/workflows/deploy.yml` runs `npm run validate:tools`, `npm run lint`, and
`npm run check` before the build, and `.husky/pre-commit` runs `npm run validate:tools:quick`. Enable the local
hook once with `git config core.hooksPath .husky`.

`scripts/maintenance-scheduler.js` tracks weekly, monthly, quarterly, and annual
reviews. Weekly work runs quick validation and reviews feedback. Monthly work
runs `npm run validate:tools:urls` and `npm run tools:freshness`, then updates
stale entries. Quarterly and annual work reviews category balance, labels, and
the schema itself.

## Verification

Run `npm run validate:tools`, `npm test`, `npm run lint`, `npm run check`, and
`npm run build` after changing catalog data, types, validation rules, or the tools UI.
