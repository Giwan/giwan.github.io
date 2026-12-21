import React from 'react';
import type { ModStep } from '../_visualData';

type Props = {
  steps: ModStep[];
  dividend: number;
  divisor: number;
  result: number;
};

export function StepPanel({ steps, dividend, divisor, result }: Props) {
  return (
    <section className="rounded-none border border-border p-4" aria-labelledby="steps-heading">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 id="steps-heading" className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          Step by step
        </h3>
        <p className="text-sm text-muted-foreground" aria-live="polite">
          mod({dividend}, {divisor}) = <strong className="font-mono text-editorial">{result}</strong>
        </p>
      </div>

      <ol className="mt-3 space-y-2 text-sm">
        {steps.map((step, index) => (
          <li key={step.title} className="flex flex-wrap items-baseline gap-x-2">
            <span className="text-muted-foreground">{index + 1}.</span>
            <span className="text-foreground">{step.title}</span>
            <code className="font-mono text-xs text-editorial">{step.expression}</code>
            <span className="text-foreground">= {step.result}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
