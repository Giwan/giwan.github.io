import {
  initialDiscountState,
  resetDiscount,
  setCartTotal,
  setCategories,
  setPremium,
  type DiscountAuditEntry,
  type DiscountState,
  type Transition,
} from '../_discount';

export type DemoState = {
  discount: DiscountState;
  log: DiscountAuditEntry[];
};

export type DemoAction =
  | { type: 'apply'; after: DiscountState }
  | { type: 'audit'; entry: Omit<DiscountAuditEntry, 'id'> }
  | { type: 'clear-log' };

export const initialDemoState = (): DemoState => ({
  discount: initialDiscountState(),
  log: [],
});

// Timestamps arrive in the action payload; the reducer stays pure.
export const demoReducer = (state: DemoState, action: DemoAction): DemoState => {
  switch (action.type) {
    case 'apply':
      return { ...state, discount: action.after };
    case 'audit':
      return {
        ...state,
        log: [{ ...action.entry, id: state.log.length + 1 }, ...state.log].slice(0, 12),
      };
    case 'clear-log':
      return { ...state, log: [] };
  }
};

type Audit = { record: (before: DiscountState, after: DiscountState) => void };

type ActionsOptions = {
  state: DiscountState;
  dispatch: (action: DemoAction) => void;
  audit: Audit;
};

// Handlers are a factory: the component only forwards events as props. Each
// handler describes the next state with a pure transition, records the change
// through the injected audit sink, then dispatches the resulting state.
export const createDemoActions = ({ state, dispatch, audit }: ActionsOptions) => {
  const run = (transition: Transition): void => {
    const before = state;
    const after = transition(state);
    audit.record(before, after);
    dispatch({ type: 'apply', after });
  };

  return {
    setPremium: (value: boolean) => run(setPremium(value)),
    setCartTotal: (total: number) => run(setCartTotal(total)),
    setCategories: (categories: string[]) => run(setCategories(categories)),
    reset: () => run(resetDiscount),
    clearLog: () => dispatch({ type: 'clear-log' }),
  };
};
