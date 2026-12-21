import { describePages } from '../_pageNumbers';
import { pageModelRows, pageSummaryRows, statusMessage, validationMessage } from './_stateRows';

describe('derived summary rows', () => {
  it('describes a centred window', () => {
    const rows = pageSummaryRows(describePages(5, 10));
    expect(rows).toEqual([
      { label: 'Current page', value: '5' },
      { label: 'Total pages', value: '10' },
      { label: 'Visible pages', value: '3, 4, 5, 6, 7' },
      { label: 'Leading ellipsis', value: 'yes' },
      { label: 'Trailing ellipsis', value: 'yes' },
      { label: 'Can go previous', value: 'yes' },
      { label: 'Can go next', value: 'yes' },
    ]);
  });
});

describe('the hidden page-model table', () => {
  it('names each visible page relative to the current one', () => {
    expect(pageModelRows(describePages(5, 10))).toEqual([
      { page: 3, position: 'before current', isCurrent: false },
      { page: 4, position: 'before current', isCurrent: false },
      { page: 5, position: 'current', isCurrent: true },
      { page: 6, position: 'after current', isCurrent: false },
      { page: 7, position: 'after current', isCurrent: false },
    ]);
  });

  it('labels the first and last page when they are visible', () => {
    const rows = pageModelRows(describePages(1, 4));
    expect(rows[0]).toEqual({ page: 1, position: 'current', isCurrent: true });
    expect(rows[rows.length - 1]).toEqual({ page: 4, position: 'last', isCurrent: false });
  });

  it('is empty when there are no pages', () => {
    expect(pageModelRows(describePages(0, 0))).toEqual([]);
  });
});

describe('status and validation copy', () => {
  it('reports the visible window in a live region', () => {
    expect(statusMessage(describePages(5, 10), true)).toBe(
      'Showing pages 3–7 of 10; you are on page 5.',
    );
  });

  it('names the reason the input is invalid', () => {
    expect(validationMessage(describePages(11, 10))).toBe(
      'Current page 11 is past the last page (10).',
    );
    expect(validationMessage(describePages(0, 10))).toContain('at least 1');
  });
});
