/// <reference types="vite/client" />
import type { APIRoute } from 'astro';
import applicantsSource from '../_applicants.ts?raw';
import applicantsTestSource from '../_applicants.test.ts?raw';

const README = `# Applicant list — working code

These are the exact files behind the interactive demo and the Jest suite.

- \`applicants.ts\` — fixture data, pure filter/sort/summary helpers, and a fake
  API factory with an injected scheduler. No React imports.
- \`applicants.test.ts\` — Jest tests, including the factory's success and
  failure paths driven by fakes instead of real timers.

## Run the tests

Put both TypeScript files in one folder inside a project with Jest configured
for TypeScript, then run:

    npx jest applicants.test.ts

## The key idea

Filtering, sorting, and the result summary are pure derivations from one list.
Sorting decorates each row with its original index before sorting, so equal
keys keep their input order in both directions. The async request sequence and
the fake server live in factories with injected dependencies, so the component
holds only state.

Article: https://giwan.github.io/blog/2022-09-19-applicant-list/
`;

const FILES: Record<string, { content: string; filename: string }> = {
  applicants: { content: applicantsSource, filename: 'applicants.ts' },
  'applicants-test': { content: applicantsTestSource, filename: 'applicants.test.ts' },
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
