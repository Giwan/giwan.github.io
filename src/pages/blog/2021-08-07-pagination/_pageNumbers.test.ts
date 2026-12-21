import {
  canGoNext,
  canGoPrevious,
  describePages,
  firstPage,
  getPageNumbers,
  isPageInputValid,
  lastPage,
  nextPage,
  pageRange,
  previousPage,
} from './_pageNumbers';

type PageCase = [string, number, number, number | undefined, number[]];

describe('getPageNumbers', () => {
  const cases: PageCase[] = [
    ['no pages', 0, 0, undefined, []],
    ['a single page', 1, 1, undefined, [1]],
    ['fewer pages than the window', 3, 4, undefined, [1, 2, 3, 4]],
    ['first page anchors the window', 1, 10, undefined, [1, 2, 3, 4, 5]],
    ['second page still anchors the window', 2, 10, undefined, [1, 2, 3, 4, 5]],
    ['middle page is centred', 5, 10, undefined, [3, 4, 5, 6, 7]],
    ['last page anchors the window', 10, 10, undefined, [6, 7, 8, 9, 10]],
    ['second to last page still anchors the window', 9, 10, undefined, [6, 7, 8, 9, 10]],
    ['one sibling', 5, 10, 1, [4, 5, 6]],
    ['no siblings', 5, 10, 0, [5]],
    ['three siblings', 5, 20, 3, [2, 3, 4, 5, 6, 7, 8]],
    ['current past total', 11, 10, undefined, []],
    ['current below one', 0, 10, undefined, []],
    ['fractional current', 2.5, 10, undefined, []],
    ['fractional total', 1, 10.5, undefined, []],
    ['negative total', 1, -3, undefined, []],
    ['NaN current', NaN, 10, undefined, []],
    ['infinite total', 1, Infinity, undefined, []],
    ['negative siblings', 5, 10, -1, []],
    ['fractional siblings', 5, 10, 1.5, []],
  ];

  test.each(cases)('%s', (_label, current, total, siblings, expected) => {
    expect(getPageNumbers(current, total, siblings)).toEqual(expected);
  });
});

describe('pageRange', () => {
  test.each([
    [1, 10, { start: 1, end: 5 }],
    [5, 10, { start: 3, end: 7 }],
    [10, 10, { start: 6, end: 10 }],
    [0, 0, { start: 0, end: 0 }],
    [0, 10, { start: 0, end: 0 }],
  ] as const)('pageRange(%i, %i)', (current, total, expected) => {
    expect(pageRange(current, total)).toEqual(expected);
  });
});

describe('isPageInputValid', () => {
  test.each([
    [0, 0, true],
    [1, 1, true],
    [5, 10, true],
    [10, 10, true],
    [0, 10, false],
    [11, 10, false],
    [2.5, 10, false],
    [1, -1, false],
    [NaN, 10, false],
  ] as const)('valid(%s, %s)', (current, total, expected) => {
    expect(isPageInputValid(current, total)).toBe(expected);
  });
});

describe('navigation guards and transitions', () => {
  test.each([
    [1, 10, false, true],
    [5, 10, true, true],
    [10, 10, true, false],
    [0, 0, false, false],
    [0, 10, false, false],
    [11, 10, false, false],
  ] as const)('guards(%i, %i)', (current, total, previous, next) => {
    expect(canGoPrevious(current, total)).toBe(previous);
    expect(canGoNext(current, total)).toBe(next);
  });

  it('moves one page only when the guard allows it', () => {
    expect(firstPage()).toBe(1);
    expect(lastPage(10)).toBe(10);
    expect(previousPage(5, 10)).toBe(4);
    expect(previousPage(1, 10)).toBe(1);
    expect(nextPage(5, 10)).toBe(6);
    expect(nextPage(10, 10)).toBe(10);
  });
});

describe('describePages', () => {
  it('records ellipses on both sides of a centred window', () => {
    expect(describePages(5, 10)).toEqual({
      current: 5,
      total: 10,
      visible: [3, 4, 5, 6, 7],
      leadingEllipsis: true,
      trailingEllipsis: true,
      canGoPrevious: true,
      canGoNext: true,
    });
  });

  it('has no leading ellipsis on the first page', () => {
    const summary = describePages(1, 10);
    expect(summary.leadingEllipsis).toBe(false);
    expect(summary.trailingEllipsis).toBe(true);
    expect(summary.canGoPrevious).toBe(false);
  });

  it('has no trailing ellipsis on the last page', () => {
    const summary = describePages(10, 10);
    expect(summary.leadingEllipsis).toBe(true);
    expect(summary.trailingEllipsis).toBe(false);
    expect(summary.canGoNext).toBe(false);
  });

  it('omits both ellipses when every page fits', () => {
    const summary = describePages(3, 3);
    expect(summary.visible).toEqual([1, 2, 3]);
    expect(summary.leadingEllipsis).toBe(false);
    expect(summary.trailingEllipsis).toBe(false);
  });

  it('is empty for no pages and for invalid input', () => {
    expect(describePages(0, 0).visible).toEqual([]);
    expect(describePages(0, 10)).toEqual({
      current: 0,
      total: 10,
      visible: [],
      leadingEllipsis: false,
      trailingEllipsis: false,
      canGoPrevious: false,
      canGoNext: false,
    });
  });
});
