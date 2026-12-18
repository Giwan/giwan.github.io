import { earliestAt, elapsedLabel } from './_logFormat';

describe('log formatting', () => {
  it('takes the oldest timestamp from a newest-first log', () => {
    expect(earliestAt([{ at: 300 }, { at: 200 }, { at: 100 }])).toBe(100);
    expect(earliestAt([])).toBe(0);
  });

  it('formats elapsed time relative to the first entry', () => {
    expect(elapsedLabel(350, 100)).toBe('+250ms');
  });
});
