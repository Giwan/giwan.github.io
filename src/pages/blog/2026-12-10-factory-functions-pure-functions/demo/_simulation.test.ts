import { addOptimistic, confirmAdd, emptyBasket, failAdd } from '../_basket';
import { canAddTwice, createDemoActions } from './_demoActions';
import { createSimulatedApi } from './_simulatedApi';
import { describeTransition, demoReducer, initialDemoState } from './_simulation';

describe('describeTransition', () => {
  it('names pending, confirmed, and error changes with a structured kind', () => {
    const empty = emptyBasket();
    const pending = addOptimistic(empty, 'bananas');
    expect(describeTransition(empty, pending)).toEqual({
      label: "pending('bananas') +1",
      kind: 'pending',
      productId: 'bananas',
    });

    const confirmed = confirmAdd(pending, 'bananas', 1);
    expect(describeTransition(pending, confirmed)).toEqual({
      label: "confirmed('bananas') = 1 · pending('bananas') -1",
      kind: 'confirmed',
      productId: 'bananas',
    });

    const failed = failAdd(pending, 'bananas');
    expect(describeTransition(pending, failed)).toEqual({
      label: 'pending(\'bananas\') -1 · error set',
      kind: 'failed',
      productId: 'bananas',
    });
  });
});

describe('demoReducer', () => {
  it('records a pure transition and leaves the previous state alone', () => {
    const before = initialDemoState();
    const after = demoReducer(before, { type: 'transition', transition: (state) => addOptimistic(state, 'bananas'), at: 100 });

    expect(after.basket.pending.bananas).toBe(1);
    expect(after.log[0].label).toBe("pending('bananas') +1");
    expect(after.log[0].kind).toBe('pending');
    expect(after.log[0].at).toBe(100);
    expect(before.basket).toEqual(emptyBasket());
    expect(before.log).toEqual([]);
  });

  it('resets to the initial state', () => {
    const changed = demoReducer(initialDemoState(), { type: 'mode', mode: 'slow' });
    expect(demoReducer(changed, { type: 'reset' })).toEqual(initialDemoState());
  });
});

describe('createSimulatedApi', () => {
  const createScheduler = () => {
    const scheduled: Array<{ fn: () => void; handle: ReturnType<typeof setTimeout> }> = [];
    const scheduler = {
      schedule: (fn: () => void, _ms: number) => {
        const handle = { id: scheduled.length } as unknown as ReturnType<typeof setTimeout>;
        scheduled.push({ fn, handle });
        return handle;
      },
      cancel: (handle: ReturnType<typeof setTimeout>) => {
        const index = scheduled.findIndex((item) => item.handle === handle);
        if (index >= 0) scheduled.splice(index, 1);
      },
    };
    return { scheduler, scheduled };
  };

  it('resolves with the server total and consumes the failure flag', async () => {
    const { scheduler, scheduled } = createScheduler();
    const onFailConsumed = jest.fn();
    const api = createSimulatedApi({ scheduler, delayFor: () => 0, onFailConsumed });

    const first = api.addToBasket('bananas');
    scheduled[scheduled.length - 1].fn();
    await expect(first).resolves.toBe(1);

    api.setFailNext(true);
    const second = api.addToBasket('bananas');
    scheduled[scheduled.length - 1].fn();
    await expect(second).rejects.toThrow('network down');
    expect(onFailConsumed).toHaveBeenCalledTimes(1);
  });

  it('cancels queued responses', () => {
    const { scheduler, scheduled } = createScheduler();
    const api = createSimulatedApi({ scheduler, delayFor: () => 0 });
    void api.addToBasket('milk');

    api.cancelAll();

    expect(scheduled).toEqual([]);
  });
});

describe('createDemoActions', () => {
  it('refuses a race that would exceed the cap', async () => {
    const dispatch = jest.fn();
    const add = jest.fn(async (_productId: string): Promise<void> => {});
    const api = createSimulatedApi();
    const basket = { confirmed: { bananas: 99 }, pending: {}, error: null };

    expect(canAddTwice(basket, 'bananas')).toBe(false);
    createDemoActions({ api, dispatch, add, basket }).race();
    expect(add).not.toHaveBeenCalled();
  });

  it('books in-flight work and releases it when the request settles', async () => {
    const dispatch = jest.fn();
    const add = jest.fn(async (_productId: string): Promise<void> => {});
    const api = createSimulatedApi();

    createDemoActions({ api, dispatch, add, basket: emptyBasket() }).addOne('bananas');
    await Promise.resolve();

    expect(add).toHaveBeenCalledWith('bananas');
    expect(dispatch).toHaveBeenCalledWith({ type: 'in-flight', delta: 1 });
    expect(dispatch).toHaveBeenCalledWith({ type: 'in-flight', delta: -1 });
  });
});
