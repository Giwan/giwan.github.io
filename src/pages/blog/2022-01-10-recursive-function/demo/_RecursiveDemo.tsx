import React, { useMemo, useReducer } from 'react';
import { validate, type ValidationResult } from '../_validate';
import { demoReducer, initialDemoState } from './_demoState';
import { Controls } from './_Controls';
import { TracePanel } from './_TracePanel';
import { TestPanel } from './_TestPanel';

export function RecursiveDemo() {
  const [state, dispatch] = useReducer(demoReducer, undefined, initialDemoState);

  const result: ValidationResult = useMemo(
    () => validate(state.urls, state.strategy),
    [state.urls, state.strategy],
  );

  return (
    <div className="not-prose my-8 space-y-4 font-sans">
      <p className="text-sm text-muted-foreground">
        Edit the list, then switch between the recursive walk and the loop. Both apply the same pure
        check and stop at the first invalid URL; the trace and the test panel below use the exact
        module the Jest suite imports.
      </p>

      <Controls
        strategy={state.strategy}
        urls={state.urls}
        onStrategyChange={(strategy) => dispatch({ type: 'set-strategy', strategy })}
        onUrlChange={(index, value) => dispatch({ type: 'set-url', index, value })}
        onAddUrl={() => dispatch({ type: 'add-url' })}
        onRemoveUrl={(index) => dispatch({ type: 'remove-url', index })}
        onReset={() => dispatch({ type: 'reset' })}
      />

      <TracePanel result={result} strategy={state.strategy} />
      <TestPanel />
    </div>
  );
}

export default RecursiveDemo;
