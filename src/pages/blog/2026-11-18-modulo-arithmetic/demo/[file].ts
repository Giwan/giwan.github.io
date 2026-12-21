/// <reference types="vite/client" />
import type { APIRoute } from 'astro';
import moduloSource from '../_modulo.ts?raw';
import moduloTestSource from '../_modulo.test.ts?raw';
import visualSource from '../_visualData.ts?raw';
import visualTestSource from '../_visualData.test.ts?raw';

const README = `# Modulo arithmetic — working code

These are the exact files behind the interactive demo and the Jest suite.

- \`modulo.ts\` — pure helpers for remainder, mathematical modulo, index wrapping,
  even distribution, range normalisation, and gcd. No React imports.
- \`visualData.ts\` — pure derivations that turn two validated inputs into every
  row the demo renders.
- \`*.test.ts\` — the Jest suites, with table-driven cases for negative values,
  boundaries, and invalid input.

## Run the tests

Put the TypeScript files in one folder inside a project with Jest configured
for TypeScript, then run:

    npx jest modulo.test.ts visualData.test.ts

## The key idea

JavaScript's \`%\` is a remainder: the sign follows the dividend. Mathematical
modulo takes the sign of the divisor, so a positive divisor always produces a
value in \`[0, divisor)\`. One extra step — \`(remainder + divisor) % divisor\` —
makes negative inputs wrap correctly. Keep the helpers pure and every caller
gets the same answer.

Article: https://giwan.github.io/blog/2026-11-18-modulo-arithmetic/
`;

const FILES: Record<string, { content: string; filename: string }> = {
  modulo: { content: moduloSource, filename: 'modulo.ts' },
  'modulo-test': { content: moduloTestSource, filename: 'modulo.test.ts' },
  'visual-data': { content: visualSource, filename: 'visualData.ts' },
  'visual-data-test': { content: visualTestSource, filename: 'visualData.test.ts' },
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
