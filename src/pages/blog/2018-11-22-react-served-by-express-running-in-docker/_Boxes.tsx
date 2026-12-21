import React, { useReducer } from 'react';
import { boxesReducer, flowBoxes, initialBoxesState } from './_boxes';
import { Box } from './_Box';

/** Wiring only: React holds the state; the pure reducer owns the transitions. */
export function Boxes() {
  const [state, dispatch] = useReducer(boxesReducer, initialBoxesState);

  return (
    <div className="not-prose my-8 space-y-3 font-sans">
      <p className="text-sm text-muted-foreground">
        Select a step to see what it does, then select it again to return to the
        full flow.
      </p>

      <div aria-live="polite">
        {state.view === 'detail' ? (
          <div className="mx-auto max-w-2xl">
            <Box box={state.box} isDetail onSelect={() => dispatch({ type: 'reset' })} />
          </div>
        ) : (
          <div
            role="group"
            aria-label="How environment variables reach the front-end"
            className="grid gap-4 md:grid-cols-2 lg:grid-cols-4"
          >
            {flowBoxes.map((box) => (
              <Box
                key={box.label}
                box={box}
                onSelect={(selected) => dispatch({ type: 'select', box: selected })}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Boxes;
