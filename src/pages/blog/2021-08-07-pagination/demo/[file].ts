/// <reference types="vite/client" />
import type { APIRoute } from 'astro';
import pageNumbersSource from '../_pageNumbers.ts?raw';
import pageNumbersTestSource from '../_pageNumbers.test.ts?raw';

const README = `# Pagination page numbers — working code

These are the exact files behind the interactive demo and the Jest suite.

- \`pageNumbers.ts\` — the visible window, navigation guards, transitions, and the page summary. No React imports.
- \`pageNumbers.test.ts\` — table-driven Jest tests for edges, ellipses, and invalid input.

## Run the tests

Put both TypeScript files in one folder inside a project with Jest configured
for TypeScript (Babel or ts-jest), then run:

    npx jest pageNumbers.test.ts

## The key idea

\`pageRange\` clamps a centred window to the first or last page when near an edge,
so a total of 10 and two siblings always yields five page buttons. \`describePages\`
adds the leading and trailing ellipsis flags plus the previous/next guards. The
nav, the status line, and the tables all read that one result.

Article: https://giwan.github.io/blog/2021-08-07-pagination/
`;

const FILES: Record<string, { content: string; filename: string }> = {
  'page-numbers': { content: pageNumbersSource, filename: 'pageNumbers.ts' },
  'page-numbers-test': { content: pageNumbersTestSource, filename: 'pageNumbers.test.ts' },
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
