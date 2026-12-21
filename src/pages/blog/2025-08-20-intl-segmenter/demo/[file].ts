/// <reference types="vite/client" />
import type { APIRoute } from 'astro';
import segmentSource from '../_segment.ts?raw';
import segmentTestSource from '../_segment.test.ts?raw';

const README = `# Intl.Segmenter — working code

These are the exact files behind the interactive demo and the Jest suite.

- \`segment.ts\` — the locale factory, pure segmentation and stats helpers, and the abbreviation protections. No React imports.
- \`segment.test.ts\` — table-driven Jest tests for empty input, single and multiple sentences, abbreviations, and locale variation.

## Run the tests

Put both TypeScript files in one folder inside a project with Jest configured for
TypeScript (Babel or ts-jest), then run:

    npx jest segment.test.ts

## The key idea

Configure a segmenter once per locale and reuse it: \`segmentBySentence(locale)\`
returns a function you can call for any number of texts. The actual option is
\`granularity: 'sentence'\`. The helpers are pure, so the demo, the tests, and
these downloads cannot drift apart.

The abbreviation helpers protect the trailing period of a known abbreviation
before segmenting and restore it afterwards — a small, testable workaround for
a rule-based boundary decision.

Article: https://giwan.github.io/blog/2025-08-20-intl-segmenter/
`;

const FILES: Record<string, { content: string; filename: string }> = {
  segment: { content: segmentSource, filename: 'segment.ts' },
  'segment-test': { content: segmentTestSource, filename: 'segment.test.ts' },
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
