import { addOptimistic, emptyBasket, failAdd } from '../_basket';
import { buildTimeline, TIMELINE, timelineX, timelineY } from './_timelineData';
import type { LogEntry } from './_types';

const entry = (overrides: Partial<LogEntry>): LogEntry => ({
  id: 1,
  label: '',
  at: 0,
  state: emptyBasket(),
  kind: 'other',
  ...overrides,
});

describe('buildTimeline', () => {
  it('includes the initial state and derives the scale', () => {
    const model = buildTimeline([], ['bananas']);
    expect(model.snapshots).toEqual([emptyBasket()]);
    expect(model.steps).toBe(0);
    expect(model.max).toBe(1);
    expect(model.grid).toEqual([0, 1]);
  });

  it('marks failures from structured entry kinds, not label strings', () => {
    const failedState = failAdd(addOptimistic(emptyBasket(), 'bananas'), 'bananas');
    const oldest = entry({ id: 1, state: failedState, kind: 'failed', productId: 'bananas', label: 'anything' });
    const newest = entry({ id: 2, state: failedState, kind: 'pending', productId: 'milk', label: 'anything' });

    const model = buildTimeline([newest, oldest], ['bananas', 'milk']);

    expect(model.snapshots).toHaveLength(3);
    expect(model.failures).toEqual([{ index: 1, productId: 'bananas' }]);
  });
});

describe('timeline geometry', () => {
  it('maps the first step to the left axis and the maximum to the top', () => {
    expect(timelineX(0, 4)).toBe(TIMELINE.left);
    expect(timelineX(4, 4)).toBe(TIMELINE.width - TIMELINE.right);
    expect(timelineY(2, 2)).toBe(TIMELINE.top);
    expect(timelineY(0, 2)).toBe(TIMELINE.height - TIMELINE.bottom);
  });
});
