import type { ApiMode } from './_types';

type Scheduler = {
  schedule: (fn: () => void, ms: number) => ReturnType<typeof setTimeout>;
  cancel: (handle: ReturnType<typeof setTimeout>) => void;
};

const defaultScheduler: Scheduler = {
  schedule: (fn, ms) => setTimeout(fn, ms),
  cancel: (handle) => clearTimeout(handle),
};

export const defaultDelayFor = (mode: ApiMode, productId: string): number =>
  mode === 'slow' ? (productId === 'bananas' ? 900 : 300) : 20;

type SimulatedApiOptions = {
  delayFor?: (mode: ApiMode, productId: string) => number;
  scheduler?: Scheduler;
  onFailConsumed?: () => void;
};

// Timers and server truth live in a factory with injected side effects.
export const createSimulatedApi = ({
  delayFor = defaultDelayFor,
  scheduler = defaultScheduler,
  onFailConsumed = () => {},
}: SimulatedApiOptions = {}) => {
  const timers = new Set<ReturnType<typeof setTimeout>>();
  let serverQty: Record<string, number> = {};
  let mode: ApiMode = 'instant';
  let failNext = false;

  return {
    addToBasket: (productId: string) => new Promise<number>((resolve, reject) => {
      const handle = scheduler.schedule(() => {
        timers.delete(handle);

        if (failNext) {
          failNext = false;
          onFailConsumed();
          reject(new Error('network down'));
          return;
        }

        serverQty = { ...serverQty, [productId]: (serverQty[productId] ?? 0) + 1 };
        resolve(serverQty[productId]);
      }, delayFor(mode, productId));
      timers.add(handle);
    }),
    setMode: (next: ApiMode) => { mode = next; },
    setFailNext: (next: boolean) => { failNext = next; },
    cancelAll: () => {
      timers.forEach(scheduler.cancel);
      timers.clear();
    },
    reset: () => {
      serverQty = {};
      failNext = false;
    },
  };
};

export type SimulatedApi = ReturnType<typeof createSimulatedApi>;
