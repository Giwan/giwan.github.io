import React, { useMemo, useState } from 'react';
import { deriveView, validateInputs } from '../_visualData';
import { Controls } from './_Controls';
import { ErrorAlert } from './_ErrorAlert';
import { StepPanel } from './_StepPanel';
import { WrapGrid } from './_WrapGrid';
import { HelperPanel } from './_HelperPanel';

/** Wiring only: inputs in, a pure derived view out. No arithmetic in JSX. */
export function ModuloDemo() {
  const [magnitude, setMagnitude] = useState('17');
  const [divisor, setDivisor] = useState('5');
  const [negative, setNegative] = useState(false);

  const check = useMemo(
    () => validateInputs(Number(magnitude), negative, Number(divisor)),
    [magnitude, divisor, negative],
  );
  const view = useMemo(
    () => (check.ok ? deriveView(check.dividend, check.divisor) : null),
    [check],
  );

  return (
    <div className="not-prose my-8 space-y-4 font-sans">
      <p className="text-sm text-muted-foreground">
        Change the inputs and watch the pure helpers derive every panel. The highlighted
        slot is the mathematical modulo; the muted slot is the raw JavaScript remainder.
      </p>

      <Controls
        magnitude={magnitude}
        divisor={divisor}
        negative={negative}
        onMagnitudeChange={setMagnitude}
        onDivisorChange={setDivisor}
        onNegativeChange={setNegative}
      />

      {!check.ok && <ErrorAlert message={check.message} />}

      {view && (
        <>
          <StepPanel
            steps={view.steps}
            dividend={view.dividend}
            divisor={view.divisor}
            result={view.result}
          />
          <WrapGrid divisor={view.divisor} rows={view.rows} />
          <HelperPanel rows={view.helpers} dividend={view.dividend} divisor={view.divisor} />
        </>
      )}
    </div>
  );
}

export default ModuloDemo;
