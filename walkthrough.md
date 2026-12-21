# Walkthrough: blog standards and navigation fixes

The blog follows the article and demo conventions in `agent-docs/article-demos.md`
and `src/pages/blog/2026-12-10-factory-functions-pure-functions/`. All 47 posts
pass SEO validation, and the test suite covers the new demos and navigation links.

## Changes

### Demo correctness

- `src/pages/blog/2018-11-22-react-served-by-express-running-in-docker/`:
  `_Boxes.tsx` holds the reducer state and wires `client:visible`. `_boxes.ts`
  owns the flow data and pure reducer, `_Box.tsx` renders one step, and
  `_boxes.test.ts` covers six transitions.
- `src/pages/blog/2020-12-23-animation/_RadarDemo.astro` renders the local
  `_radar.png` through Astro's `<Image />` with alt text and a caption. The
  external Glitch demo returns HTTP 410.

### Frontmatter and validation

- `src/layouts/BlogArticle.astro` reads numeric `readTime` values and `categories`
  arrays. Post frontmatter uses those types, with `published` as a date string.
- `scripts/check-blog-seo.js` treats `2020-1-16-css-grid` as a legacy slug, as
  `agent-docs/editorial-design-seo.md` requires.

### Companion demos

Six demo pages follow the basket demo conventions: one plain `.ts` logic module,
pure derivations, factories for side effects, a thin React wiring component,
co-located tests, an accessible view, draft-only frontmatter, and a `?raw`
download endpoint.

| Article | Demo |
| --- | --- |
| `2025-08-20-intl-segmenter` | locale-aware sentence segmentation |
| `2022-01-10-recursive-function` | recursive validation and its loop equivalent |
| `2021-08-07-pagination` | pure five-page window and ellipses |
| `2022-09-19-applicant-list` | pure filter and sort with a fake server |
| `2026-11-18-modulo-arithmetic` | remainder versus modulo with a wrap grid |
| `2026-06-16-narrative-code` | discount story with a transition log |

The modulo article and its demo live in `src/pages/blog/2026-11-18-modulo-arithmetic/`.

### Article structure

`src/pages/blog/2026-06-16-narrative-code/index.md` contains the demo callout,
three PR review questions, a consequences section, one consolidated code block,
and a link to the factory functions article. Each parent article links to its demo.

### Navigation and search

`astro.config.mjs` sets `trailingSlash: 'always'`, and the dev server returns 404
for URLs without the slash. Three components generate those URLs:

- `src/components/Categories/CategoryItem.tsx` generates `/tools/<category>/`.
- `src/components/Search/SearchResults.jsx` and `SearchResultItem.jsx` generate
  `/blog/<id>/`.
- `src/components/Search/SearchQuery.jsx` focuses its input on mount. The
  Cmd/Ctrl+K shortcut still focuses and selects the input.

Tests for these paths live in `src/components/__tests__/Categories.test.tsx`,
`src/components/Search/__test__/SearchResults.test.tsx`, and
`src/components/Search/__test__/SearchQuery.test.tsx`.

## Verification

- `npm run validate:blog-seo`: 0 errors, 0 warnings across 47 posts.
- `npx jest --runInBand`: 33 suites, 342 tests passed.
- `npm run lint`: 0 errors; 26 warnings remain in files outside this change.
- `ASTRO_TELEMETRY_DISABLED=1 XDG_CONFIG_HOME=/tmp npm run build`: 88 pages.
- All seven demo routes and sampled download endpoints return 200 from a local
  static server.
- `docs/rss.xml`, `src/cache/searchData.js`, and the homepage contain no demo URLs.
