import { displayedQuantity, emptyBasket, type BasketState } from '../_basket';
import type { LogEntry } from './_types';

export const TIMELINE = { width: 640, height: 200, left: 36, right: 16, top: 16, bottom: 28 } as const;

const PLOT_WIDTH = TIMELINE.width - TIMELINE.left - TIMELINE.right;
const PLOT_HEIGHT = TIMELINE.height - TIMELINE.top - TIMELINE.bottom;

export type FailureMark = { index: number; productId: string };

export type TimelineModel = {
  snapshots: BasketState[];
  steps: number;
  max: number;
  grid: number[];
  failures: FailureMark[];
};

export const buildTimeline = (entries: LogEntry[], products: string[]): TimelineModel => {
  const snapshots = [emptyBasket(), ...[...entries].reverse().map((entry) => entry.state)];
  const steps = snapshots.length - 1;
  const max = Math.max(
    1,
    ...products.flatMap((productId) => snapshots.map((state) => displayedQuantity(state, productId))),
  );

  const failures = entries.flatMap((entry, index) => {
    if (entry.kind !== 'failed' || !entry.productId || !products.includes(entry.productId)) return [];
    return [{ index: entries.length - index, productId: entry.productId }];
  });

  return {
    snapshots,
    steps,
    max,
    grid: [...new Set([0, Math.round(max / 2), max])],
    failures,
  };
};

export const timelineX = (index: number, steps: number): number =>
  TIMELINE.left + (index * PLOT_WIDTH) / Math.max(1, steps);

export const timelineY = (value: number, max: number): number =>
  TIMELINE.top + PLOT_HEIGHT - (value / max) * PLOT_HEIGHT;
