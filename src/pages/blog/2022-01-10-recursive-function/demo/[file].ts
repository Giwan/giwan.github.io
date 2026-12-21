/// <reference types="vite/client" />
import type { APIRoute } from 'astro';
import validateSource from '../_validate.ts?raw';
import validateTestSource from '../_validate.test.ts?raw';
import scenariosSource from '../_validate.scenarios.ts?raw';

const README = `# Recursive vs loop validation — working code

These are the exact files behind the interactive demo and the Jest suite.

- \`validate.ts\` — the pure URL check, the recursive walk, the loop equivalent, and the shared summary. No React imports.
- \`validate.scenarios.ts\` — the scenarios shared by the tests and the browser panel.
- \`validate.test.ts\` — the Jest tests consuming those scenarios.

## Run the tests

Put the three TypeScript files in one folder inside a project with Jest configured
for TypeScript (Babel or ts-jest), then run:

    npx jest validate.test.ts

## The key idea

The recursive function and the loop do the same work: check the current item,
record the step, and continue only if it passed. Both stop at the first invalid
URL and return a value built from a pure \`summarize\` helper. Because neither
performs I/O nor reads a clock, their results are equal for the same input.
That equivalence is a testable property, not a claim in prose.

Article: https://giwan.github.io/blog/2022-01-10-recursive-function/
`;

const FILES: Record<string, { content: string; filename: string }> = {
  validate: { content: validateSource, filename: 'validate.ts' },
  scenarios: { content: scenariosSource, filename: 'validate.scenarios.ts' },
  'validate-test': { content: validateTestSource, filename: 'validate.test.ts' },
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
