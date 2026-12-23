# Coding Guidelines

Standardized practices for code quality and maintainability.

## Component Principles

1. **Astro vs React**:
   - Use `.astro` components for 90% of the UI.
   - Use React (`.tsx`) only for state-managed, interactive elements.
2. **Hydration**:
   - Minimize JavaScript. Use the most efficient hydration directive.
   - Example: `<InteractiveComponent client:visible />`

## Styling Standards

- **Tailwind First**: Strictly use Tailwind utility classes.
- **Custom CSS**: Only if Tailwind cannot achieve the result. Use CSS variables
  defined in `:root`.
- **Theming**: Refer to `tailwind.config.js` for colors and typography.

## Keyboard Access

Every feature must work fully with a keyboard. This applies to every change,
without being asked. A feature is not done until all of these hold:

1. **Reachable**: Tab reaches every control in reading order. Use native links,
   buttons, and inputs. Do not put click handlers on other elements.
2. **Operable**: every mouse, touch, or drag action has a keyboard equivalent.
   Escape closes or clears, and focus is never trapped.
3. **Visible**: the focused element has a clear outline. Use `focus-editorial`.
4. **Predictable**: focus never disappears. When a feature removes or hides the
   focused element, move focus to a sensible place.
5. **Efficient**: a control behind a long list of links gets a shortcut or an
   earlier position. Show shortcuts on the page and list them in
   `AccessibilityControls.tsx`. Check that list for conflicts first. Single-key
   shortcuts must respect the Keyboard Navigation switch in that panel.
6. **Tested**: unit tests cover the key handling. Also use the built page in a
   browser with the keyboard only.

## Internal Links

Internal URLs end with a slash and point to a page that exists. Two checks
enforce this, and the deploy workflow runs both:

- `npm run lint` rejects a path without the slash in `href` attributes and in
  `window.location` navigation.
- `npm run build` checks every link on every built page and fails with a list of
  the broken ones. The rules are in `src/utils/links/internalLinks.ts`.

Handle each keyboard shortcut in one place, `src/scripts/`, so two handlers
cannot navigate to different URLs.

## Search

Build every site search from `src/components/SearchField/` and
`src/utils/search/`, so all searches look and behave the same. When nothing
matches, show `SearchNoResults` directly below the field.

## TypeScript usage

- **Strict Types**: Avoid `any` at all costs.
- **Interfaces**: Prefer naming interfaces for component props.
- **Safety**: Use optional chaining and nullish coalescing where appropriate.

## Performance

- **Images**: Use Astro's `<Image />` component for optimization.
- **Scripts**: Externalize large scripts and load them efficiently.

## React Formatting

- **Multi-line JSX**: Wrap in parentheses, indent children.
- **No intermediate variables**: Prefer inline expressions for simple return values.

## Architecture and Plan Review

Every implementation plan and code change must follow the architecture rules in
`src/pages/blog/2026-12-10-factory-functions-pure-functions/index.md`:

1. Put business rules in pure functions that take values and return values,
   with no framework, timer, or I/O dependencies, and test them against values.
2. Put orchestration and side effects in factory functions with injected
   dependencies, so failure paths are tested as call logs without mocking the
   network or filesystem.
3. Keep the framework in the shell. React holds state and wires factories;
   core logic does not import React.
4. Shape state so invalid states are unrepresentable by construction instead of
   relying on documentation or reviewer vigilance.
5. Write tests that assert requirements such as counts and out-of-order
   interleavings, not implementation details that would pass against a bug.

Check every plan against these five rules before delivering it, and state where
it conforms or diverges. CI gates and linters complement code shape; they do
not replace it.

## Content Guidelines (Blog)

1. **Title and Headers**:
   - The article title must be defined in the frontmatter as `title`.
   - **Do NOT** use a Level 1 header (`#`) in the markdown content. The layout
     automatically renders the title as an `<h1>`.
   - Use Level 2 headers (`##`) for main sections.
2. **Validation**:
   - Run `npm run validate:blog-seo` before publishing to ensure compliance with
     SEO and structural standards.
3. **Companion demos**: Every new article plan must decide whether to ship an
   interactive MDX companion demo at `/blog/<slug>/demo/`, recording the reason
   when declining. Follow [article-demos.md](./article-demos.md) for the
   decision criteria and implementation rules. Its own code must practice the
   principles the article advocates.
