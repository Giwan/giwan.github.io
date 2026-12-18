import { emptyBasket, type BasketState, type Transition } from '../_basket';
import type { ApiMode, LogEntry, TransitionKind } from './_types';

export type DemoState = {
  basket: BasketState;
  log: LogEntry[];
  nextLogId: number;
  inFlight: number;
  mode: ApiMode;
  failNext: boolean;
};

export type DemoAction =
  | { type: 'transition'; transition: Transition; at: number }
  | { type: 'in-flight'; delta: 1 | -1 }
  | { type: 'mode'; mode: ApiMode }
  | { type: 'fail'; value: boolean }
  | { type: 'reset' };

export const initialDemoState = (): DemoState => ({
  basket: emptyBasket(),
  log: [],
  nextLogId: 1,
  inFlight: 0,
  mode: 'instant',
  failNext: false,
});

export type TransitionDescription = {
  label: string;
  kind: TransitionKind;
  productId?: string;
};

// A pure description of what happened, derived from before and after.
export const describeTransition = (before: BasketState, after: BasketState): TransitionDescription => {
  const confirmed = Object.keys(after.confirmed)
    .filter((id) => (after.confirmed[id] ?? 0) !== (before.confirmed[id] ?? 0))
    .map((id) => ({ id, qty: after.confirmed[id] ?? 0 }));

  const pending = [...new Set([...Object.keys(before.pending), ...Object.keys(after.pending)])]
    .map((id) => ({ id, delta: (after.pending[id] ?? 0) - (before.pending[id] ?? 0) }))
    .filter((change) => change.delta !== 0);

  const decreased = pending.find((change) => change.delta < 0);
  const increased = pending.find((change) => change.delta > 0);
  const errorSet = Boolean(after.error) && !before.error;
  const errorCleared = !after.error && Boolean(before.error);

  const parts = [
    ...confirmed.map(({ id, qty }) => `confirmed('${id}') = ${qty}`),
    ...pending.map(({ id, delta }) => `pending('${id}') ${delta > 0 ? '+' : ''}${delta}`),
  ];
  if (errorSet) parts.push('error set');
  if (errorCleared) parts.push('error cleared');

  const kind: TransitionKind = errorSet && decreased
    ? 'failed'
    : confirmed.length > 0
      ? 'confirmed'
      : increased
        ? 'pending'
        : errorCleared
          ? 'cleared'
          : 'other';

  return {
    label: parts.join(' · ') || 'no change',
    kind,
    productId: confirmed[0]?.id ?? decreased?.id ?? increased?.id,
  };
};

export const demoReducer = (state: DemoState, action: DemoAction): DemoState => {
  switch (action.type) {
    case 'transition': {
      const basket = action.transition(state.basket);
      const description = describeTransition(state.basket, basket);
      return {
        ...state,
        basket,
        log: [{
          id: state.nextLogId,
          label: description.label,
          kind: description.kind,
          productId: description.productId,
          at: action.at,
          state: basket,
        }, ...state.log].slice(0, 60),
        nextLogId: state.nextLogId + 1,
      };
    }
    case 'in-flight':
      return { ...state, inFlight: state.inFlight + action.delta };
    case 'mode':
      return { ...state, mode: action.mode };
    case 'fail':
      return { ...state, failNext: action.value };
    case 'reset':
      return initialDemoState();
  }
};
