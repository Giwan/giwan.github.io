/// <reference types="vite/client" />
import type { APIRoute } from 'astro';
import discountSource from '../_discount.ts?raw';
import discountTestSource from '../_discount.test.ts?raw';

const README = `# Narrative discount — working code

These are the exact files behind the interactive demo and the Jest suite.

- \`discount.ts\` — the domain story: eligibility, rate selection, pure
  transitions, a controller that applies them by name, and an audit factory
  with an injected clock and sink. No React imports.
- \`discount.test.ts\` — Jest tests for the decisions, the transition log, and
  the injected audit sink.

## Run the tests

Put both TypeScript files in one folder inside a project with Jest configured
for TypeScript, then run:

    npx jest discount.test.ts

## The key idea

The business rule is a set of pure functions. The controller applies named
transitions and never reads state, so it cannot hold a stale copy. Logging is a
side effect injected at the boundary: \`describeTransition(before, after)\`
derives the message and the injected sink decides where it goes.

Article: https://giwan.github.io/blog/2026-06-16-narrative-code/
`;

const FILES: Record<string, { content: string; filename: string }> = {
  discount: { content: discountSource, filename: 'discount.ts' },
  'discount-test': { content: discountTestSource, filename: 'discount.test.ts' },
  readme: { content: README, filename: 'README.md' },
};

export function getStaticPaths() {
  return Object.keys(FILES).map((file) => ({ params: { file }, props: { file } }));
}

export const GET: APIRoute = async ({ props }) => {
  const { file } = props as { file: string };
  const { content, filename } = FILES[file];

  return new Response(content, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Content-Disposition': `attachment; filename="${filename}"`,
    },
  });
};
