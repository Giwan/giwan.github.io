import React, { useEffect, useMemo, useReducer } from 'react';
import { canAdd, createBasketAdd, createBasketController } from '../_basket';
import { Controls } from './_Controls';
import { StatePanel } from './_StatePanel';
import { TransitionLog } from './_TransitionLog';
import { TimelineChart } from './_TimelineChart';
import { StackedBar } from './_StackedBar';
import { TestPanel } from './_TestPanel';
import { canAddTwice, createDemoActions } from './_demoActions';
import { createSimulatedApi } from './_simulatedApi';
import { demoReducer, initialDemoState } from './_simulation';

const PRODUCTS = ['bananas', 'milk'];

export function BasketDemo() {
  const [state, dispatch] = useReducer(demoReducer, undefined, initialDemoState);

  const api = useMemo(
    () => createSimulatedApi({ onFailConsumed: () => dispatch({ type: 'fail', value: false }) }),
    [],
  );
  const controller = useMemo(
    () => createBasketController((transition) => dispatch({ type: 'transition', transition, at: Date.now() })),
    [],
  );
  const add = useMemo(() => createBasketAdd(controller, api), [controller, api]);
  const actions = useMemo(
    () => createDemoActions({ api, dispatch, add, basket: state.basket }),
    [api, add, state.basket],
  );

  useEffect(() => () => api.cancelAll(), [api]);

  return (
    <div className="not-prose my-8 space-y-4 font-sans">
      <p className="text-sm text-muted-foreground">
        Add a product, switch to slow responses, then check <em>Fail next response</em>. Every click applies the
        same pure transitions the article describes. React only holds state; the controller and orchestration are
        the factory functions from the tested module.
      </p>

      <Controls
        mode={state.mode}
        onModeChange={actions.changeMode}
        failNext={state.failNext}
        onFailNextChange={actions.changeFailNext}
        canAdd={(productId) => canAdd(state.basket, productId)}
        canRace={canAddTwice(state.basket, 'bananas')}
        onAdd={actions.addOne}
        onRace={actions.race}
        onReset={actions.reset}
        inFlight={state.inFlight}
      />

      <div className="grid gap-4 md:grid-cols-2">
        <StatePanel state={state.basket} products={PRODUCTS} />
        <TransitionLog entries={state.log} />
      </div>

      <div className="rounded-none border border-border p-4">
        <TimelineChart entries={state.log} products={PRODUCTS} />
        <StackedBar state={state.basket} products={PRODUCTS} />
      </div>

      <TestPanel />
    </div>
  );
}

export default BasketDemo;
