/**
 * Pure page-number model for the pagination article.
 * No React imports: the demo, the tests, and the downloads all use this module.
 */

export type PageRange = {
  start: number;
  end: number;
};

export type PageSummary = {
  current: number;
  total: number;
  visible: number[];
  leadingEllipsis: boolean;
  trailingEllipsis: boolean;
  canGoPrevious: boolean;
  canGoNext: boolean;
};

export const DEFAULT_SIBLINGS = 2;

const EMPTY_RANGE: PageRange = { start: 0, end: 0 };

export const isPageInputValid = (current: number, total: number): boolean => {
  if (!Number.isInteger(current) || !Number.isInteger(total) || total < 0) return false;
  return total === 0 ? current === 0 : current >= 1 && current <= total;
};

const isSiblingCountValid = (siblings: number): boolean =>
  Number.isInteger(siblings) && siblings >= 0;

/** The visible window, anchored to the first or last page when near an edge. */
export const pageRange = (
  current: number,
  total: number,
  siblings = DEFAULT_SIBLINGS,
): PageRange => {
  if (!isPageInputValid(current, total) || !isSiblingCountValid(siblings) || total === 0) {
    return EMPTY_RANGE;
  }

  const windowSize = 2 * siblings + 1;
  const lastStart = Math.max(1, total - windowSize + 1);
  const start = Math.min(Math.max(current - siblings, 1), lastStart);
  const end = Math.min(total, start + windowSize - 1);

  return { start, end };
};

const inclusiveRange = (start: number, end: number): number[] => {
  const pages: number[] = [];
  for (let page = start; page <= end; page += 1) pages.push(page);
  return pages;
};

export const getPageNumbers = (
  current: number,
  total: number,
  siblings = DEFAULT_SIBLINGS,
): number[] => {
  const { start, end } = pageRange(current, total, siblings);
  return start === 0 ? [] : inclusiveRange(start, end);
};

export const canGoPrevious = (current: number, total: number): boolean =>
  isPageInputValid(current, total) && total > 0 && current > 1;

export const canGoNext = (current: number, total: number): boolean =>
  isPageInputValid(current, total) && total > 0 && current < total;

export const firstPage = (): number => 1;

export const lastPage = (total: number): number => total;

export const previousPage = (current: number, total: number): number =>
  canGoPrevious(current, total) ? current - 1 : current;

export const nextPage = (current: number, total: number): number =>
  canGoNext(current, total) ? current + 1 : current;

/** One pure read that drives the nav, the status line, and the tables. */
export const describePages = (
  current: number,
  total: number,
  siblings = DEFAULT_SIBLINGS,
): PageSummary => {
  const visible = getPageNumbers(current, total, siblings);
  const first = visible[0] ?? 0;
  const last = visible[visible.length - 1] ?? 0;

  return {
    current,
    total,
    visible,
    leadingEllipsis: first > 1,
    trailingEllipsis: last > 0 && last < total,
    canGoPrevious: canGoPrevious(current, total),
    canGoNext: canGoNext(current, total),
  };
};
