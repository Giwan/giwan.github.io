import { canAdd, displayedQuantity, MAX_QTY, type BasketState } from '../_basket';
import type { SimulatedApi } from './_simulatedApi';
import type { DemoAction } from './_simulation';
import type { ApiMode } from './_types';

export const canAddTwice = (state: BasketState, productId: string): boolean =>
  canAdd(state, productId) && displayedQuantity(state, productId) + 2 <= MAX_QTY;

type DemoActionsOptions = {
  api: SimulatedApi;
  dispatch: (action: DemoAction) => void;
  add: (productId: string) => Promise<void>;
  basket: BasketState;
};

// Handlers are a factory too: the component only forwards them as props.
export const createDemoActions = ({ api, dispatch, add, basket }: DemoActionsOptions) => {
  const addOne = (productId: string) => {
    if (!canAdd(basket, productId)) return;
    dispatch({ type: 'in-flight', delta: 1 });
    void add(productId).finally(() => dispatch({ type: 'in-flight', delta: -1 }));
  };

  return {
    addOne,
    race: () => {
      if (!canAddTwice(basket, 'bananas')) return;
      addOne('bananas');
      addOne('bananas');
    },
    reset: () => {
      api.cancelAll();
      api.reset();
      dispatch({ type: 'reset' });
    },
    changeMode: (mode: ApiMode) => {
      api.setMode(mode);
      dispatch({ type: 'mode', mode });
    },
    changeFailNext: (value: boolean) => {
      api.setFailNext(value);
      dispatch({ type: 'fail', value });
    },
  };
};
