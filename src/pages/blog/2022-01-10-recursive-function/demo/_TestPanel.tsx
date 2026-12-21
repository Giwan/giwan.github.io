import React, { useMemo } from 'react';
import { runScenario, validateScenarios } from '../_validate.scenarios';
import { TestScenario } from './_TestScenario';
import { summarizeRuns } from './_testSummary';

export function TestPanel() {
  const runs = useMemo(
    () => validateScenarios.map((scenario) => ({ scenario, results: runScenario(scenario) })),
    [],
  );
  const { assertionCount, passedCount, scenarioCount } = summarizeRuns(runs);

  return (
    <section className="rounded-none border border-border p-4" aria-labelledby="tests-heading">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 id="tests-heading" className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          Tests — same scenarios as Jest
        </h3>
        <p className="text-sm">
          <strong className={passedCount === assertionCount ? 'text-editorial' : 'bg-editorial px-1 text-editorial-foreground'}>
            {scenarioCount}/{runs.length} scenarios · {passedCount}/{assertionCount} assertions
          </strong>
        </p>
      </div>

      <p className="mt-2 text-sm text-muted-foreground">
        These assertions run in your browser against the exact module the Jest suite imports.
        <a
          className="focus-editorial ml-1 underline decoration-editorial underline-offset-2"
          href="./validate-test"
          download="validate.test.ts"
        >
          Download validate.test.ts
        </a>
      </p>

      <ul className="mt-3 space-y-1 text-sm">
        {runs.map(({ scenario, results }) => (
          <TestScenario
            key={scenario.name}
            name={scenario.name}
            description={scenario.description}
            results={results}
          />
        ))}
      </ul>
    </section>
  );
}
