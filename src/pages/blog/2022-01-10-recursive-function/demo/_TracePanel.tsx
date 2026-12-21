import React from 'react';
import type { Strategy, ValidationResult } from '../_validate';
import { summaryRows, traceRows } from './_traceData';

type Props = {
  result: ValidationResult;
  strategy: Strategy;
};

export function TracePanel({ result, strategy }: Props) {
  const rows = traceRows(result);
  const summary = summaryRows(result);
  const strategyName = strategy === 'recursive' ? 'recursive' : 'loop';

  return (
    <section className="rounded-none border border-border p-4" aria-labelledby="trace-heading">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 id="trace-heading" className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          Call trace — {strategyName}
        </h3>
        <p aria-live="polite" className="text-sm">
          <strong className={result.passed ? 'text-editorial' : 'bg-editorial px-1 text-editorial-foreground'}>
            {result.passed ? 'PASS' : 'FAIL'}
          </strong>
        </p>
      </div>

      {!result.passed && result.stoppedAt !== null && (
        <p role="alert" className="mt-3 border-l-2 border-editorial pl-3 text-sm font-medium text-editorial">
          Stopped at URL {result.stoppedAt + 1}. The walk does not continue past an invalid entry.
        </p>
      )}

      <table className="sr-only">
        <caption>Validation summary for the {strategyName} strategy</caption>
        <thead>
          <tr>
            <th scope="col">Field</th>
            <th scope="col">Value</th>
          </tr>
        </thead>
        <tbody>
          {summary.map((row) => (
            <tr key={row.label}>
              <th scope="row">{row.label}</th>
              <td>{row.value}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <table className="sr-only">
        <caption>Each URL visited, in order, for the {strategyName} strategy</caption>
        <thead>
          <tr>
            <th scope="col">Step</th>
            <th scope="col">URL</th>
            <th scope="col">Outcome</th>
            <th scope="col">Why</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.key}>
              <th scope="row">{row.step}</th>
              <td>{row.url}</td>
              <td>{row.outcome}</td>
              <td>{row.detail}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <ol aria-live="polite" className="mt-3 space-y-1 text-sm">
        {rows.map((row) => (
          <li key={row.key} className="border-b border-border py-1 last:border-0">
            <span className="mr-2 font-mono text-muted-foreground">{String(row.step).padStart(2, '0')}</span>
            <code className="mr-2 break-all">{row.url}</code>
            <span className={row.outcome === 'accepted' ? 'text-editorial' : 'bg-editorial px-1 text-editorial-foreground'}>
              {row.outcome}
            </span>
            <span className="ml-2 text-muted-foreground">— {row.detail}</span>
          </li>
        ))}
        {rows.length === 0 && <li className="text-muted-foreground">No URLs were visited.</li>}
      </ol>
    </section>
  );
}
