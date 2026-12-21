import type { PageSummary } from '../_pageNumbers';

export type SummaryRow = { label: string; value: string };
export type PageModelRow = { page: number; position: string; isCurrent: boolean };

const positionOf = (page: number, summary: PageSummary): string => {
  if (page === summary.current) return 'current';
  if (page === 1) return 'first';
  if (page === summary.total) return 'last';
  return page < summary.current ? 'before current' : 'after current';
};

export const pageSummaryRows = (summary: PageSummary): SummaryRow[] => [
  { label: 'Current page', value: String(summary.current) },
  { label: 'Total pages', value: String(summary.total) },
  { label: 'Visible pages', value: summary.visible.join(', ') || 'none' },
  { label: 'Leading ellipsis', value: summary.leadingEllipsis ? 'yes' : 'no' },
  { label: 'Trailing ellipsis', value: summary.trailingEllipsis ? 'yes' : 'no' },
  { label: 'Can go previous', value: summary.canGoPrevious ? 'yes' : 'no' },
  { label: 'Can go next', value: summary.canGoNext ? 'yes' : 'no' },
];

export const pageModelRows = (summary: PageSummary): PageModelRow[] =>
  summary.visible.map((page) => ({
    page,
    position: positionOf(page, summary),
    isCurrent: page === summary.current,
  }));

export const statusMessage = (summary: PageSummary, valid: boolean): string => {
  if (!valid) return 'Enter a whole current page between 1 and the total page count.';
  if (summary.total === 0) return 'There are no pages to paginate.';
  const first = summary.visible[0] ?? 0;
  const last = summary.visible[summary.visible.length - 1] ?? 0;
  return `Showing pages ${first}–${last} of ${summary.total}; you are on page ${summary.current}.`;
};

export const validationMessage = (summary: PageSummary): string => {
  if (!Number.isInteger(summary.current)) return `Current page ${summary.current} is not a whole number.`;
  if (!Number.isInteger(summary.total)) return `Total pages ${summary.total} is not a whole number.`;
  if (summary.total < 0) return 'Total pages cannot be negative.';
  if (summary.current < 0) return 'Current page cannot be negative.';
  if (summary.total > 0 && summary.current < 1) return 'Current page must be at least 1.';
  if (summary.current > summary.total) {
    return `Current page ${summary.current} is past the last page (${summary.total}).`;
  }
  return 'Check the page values.';
};
