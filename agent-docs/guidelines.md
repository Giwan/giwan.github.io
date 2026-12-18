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

## Content Guidelines (Blog)

1. **Title and Headers**:
   - The article title must be defined in the frontmatter as `title`.
   - **Do NOT** use a Level 1 header (`#`) in the markdown content. The layout
     automatically renders the title as an `<h1>`.
   - Use Level 2 headers (`##`) for main sections.
2. **Validation**:
   - Run `npm run validate:blog-seo` before publishing to ensure compliance with
     SEO and structural standards.
3. **Companion demos**: Any runnable demo, test panel, or chart that accompanies
   an article must follow [article-demos.md](./article-demos.md). Its own code
   must practice the principles the article advocates.
