/// <reference types="vite/client" />
import type { APIRoute } from 'astro';
import basketSource from '../_basket.ts?raw';
import basketTestSource from '../_basket.test.ts?raw';
import scenariosSource from '../_basket.scenarios.ts?raw';

const README = `# Factory basket — working code

These are the exact files behind the interactive demo and the Jest suite.

- \`basket.ts\` — state shape, pure transitions, read helpers, controller, and orchestration. No React imports.
- \`basket.scenarios.ts\` — the scenarios shared by the tests and the browser panel.
- \`basket.test.ts\` — Jest tests consuming those scenarios.

## Run the tests

Put the three TypeScript files in one folder inside a project with Jest configured
for TypeScript (Babel or ts-jest), then run:

    npx jest basket.test.ts

## The key idea

Server truth (\`confirmed\`) and in-flight optimistic deltas (\`pending\`) live in
separate maps. Every change is a pure transition. A confirmation releases one
delta, so two rapid adds for the same product stay correct. Failures never
restore a snapshot, so a late failure cannot wipe another product's quantity.

Article: https://giwan.github.io/blog/2026-12-10-factory-functions-pure-functions/
`;

const FILES: Record<string, { content: string; filename: string }> = {
  basket: { content: basketSource, filename: 'basket.ts' },
  'basket-test': { content: basketTestSource, filename: 'basket.test.ts' },
  scenarios: { content: scenariosSource, filename: 'basket.scenarios.ts' },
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
