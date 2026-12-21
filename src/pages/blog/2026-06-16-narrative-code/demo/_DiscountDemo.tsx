import React, { useMemo, useReducer } from 'react';
import { createDiscountAudit } from '../_discount';
import { createDemoActions, demoReducer, initialDemoState } from './_discountSim';
import { selectDiscountView } from './_discountView';
import { Controls } from './_Controls';
import { StatePanel } from './_StatePanel';
import { AuditPanel } from './_AuditPanel';

/** Wiring only: React holds state and the log; factories own the side effects. */
export function DiscountDemo() {
  const [state, dispatch] = useReducer(demoReducer, undefined, initialDemoState);

  const audit = useMemo(
    () => createDiscountAudit({
      append: (entry) => dispatch({ type: 'audit', entry }),
      now: () => Date.now(),
    }),
    [],
  );
  const actions = useMemo(
    () => createDemoActions({ state: state.discount, dispatch, audit }),
    [state.discount, audit],
  );
  const view = useMemo(() => selectDiscountView(state.discount), [state.discount]);

  const toggleCategory = (category: string): void => {
    const current = state.discount.cart.items.map((item) => item.category);
    const next = current.includes(category)
      ? current.filter((item) => item !== category)
      : [...current, category];
    actions.setCategories(next);
  };

  return (
    <div className="not-prose my-8 space-y-4 font-sans">
      <p className="text-sm text-muted-foreground">
        Every value below comes from the pure domain module in the article. React owns the
        state and the log; the transition rules and the audit sink are injected factories.
      </p>

      <Controls
        premium={state.discount.user.isPremium}
        total={state.discount.cart.total}
        categories={state.discount.cart.items.map((item) => item.category)}
        onPremiumChange={actions.setPremium}
        onTotalChange={actions.setCartTotal}
        onCategoryToggle={toggleCategory}
        onReset={actions.reset}
      />

      <div className="grid gap-4 md:grid-cols-2">
        <StatePanel view={view} />
        <AuditPanel entries={state.log} onClear={actions.clearLog} />
      </div>
    </div>
  );
}

export default DiscountDemo;
