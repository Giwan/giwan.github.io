import React from 'react';
import type { PageSummary } from '../_pageNumbers';

type Props = {
  summary: PageSummary;
  onSelect: (page: number) => void;
  onFirst: () => void;
  onPrevious: () => void;
  onNext: () => void;
  onLast: () => void;
};

const buttonClass =
  'focus-editorial rounded-none border border-border bg-background px-3 py-1.5 text-sm font-medium text-foreground transition-colors hover:border-editorial hover:text-editorial disabled:cursor-not-allowed disabled:opacity-50';

export function PageNav({ summary, onSelect, onFirst, onPrevious, onNext, onLast }: Props) {
  const { visible, current, canGoPrevious, canGoNext, leadingEllipsis, trailingEllipsis } = summary;

  return (
    <nav
      aria-label="Pagination"
      className="flex flex-wrap items-center gap-1 rounded-none border border-border p-3"
    >
      <button type="button" className={buttonClass} aria-label="First page" onClick={onFirst} disabled={!canGoPrevious}>
        &laquo;
      </button>
      <button type="button" className={buttonClass} aria-label="Previous page" onClick={onPrevious} disabled={!canGoPrevious}>
        &lsaquo;
      </button>

      {leadingEllipsis && (
        <span aria-hidden="true" className="px-1 text-muted-foreground">
          &hellip;
        </span>
      )}

      {visible.map((page) =>
        page === current ? (
          <span
            key={page}
            aria-current="page"
            className="bg-editorial px-3 py-1.5 text-sm font-semibold text-editorial-foreground"
          >
            {page}
          </span>
        ) : (
          <button
            key={page}
            type="button"
            className={buttonClass}
            aria-label={`Go to page ${page}`}
            onClick={() => onSelect(page)}
          >
            {page}
          </button>
        ),
      )}

      {trailingEllipsis && (
        <span aria-hidden="true" className="px-1 text-muted-foreground">
          &hellip;
        </span>
      )}

      <button type="button" className={buttonClass} aria-label="Next page" onClick={onNext} disabled={!canGoNext}>
        &rsaquo;
      </button>
      <button type="button" className={buttonClass} aria-label="Last page" onClick={onLast} disabled={!canGoNext}>
        &raquo;
      </button>

      {visible.length === 0 && (
        <span className="ml-2 text-sm text-muted-foreground">No pages to show</span>
      )}
    </nav>
  );
}
