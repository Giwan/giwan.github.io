import React from 'react';
import type { PageSummary } from '../_pageNumbers';
import { pageModelRows, pageSummaryRows } from './_stateRows';

type Props = { summary: PageSummary };

export function StatePanel({ summary }: Props) {
  const rows = pageSummaryRows(summary);
  const modelRows = pageModelRows(summary);

  return (
    <section className="rounded-none border border-border p-4" aria-labelledby="state-heading">
      <h3
        id="state-heading"
        className="text-sm font-semibold uppercase tracking-wide text-muted-foreground"
      >
        State, read from the pure model
      </h3>

      <table className="mt-3 w-full border-collapse text-sm">
        <caption className="sr-only">Page state derived by the page-number helpers</caption>
        <thead>
          <tr className="border-b border-border text-left text-muted-foreground">
            <th scope="col" className="py-1 font-medium">Field</th>
            <th scope="col" className="py-1 font-medium">Value</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.label} className="border-b border-border last:border-0">
              <th scope="row" className="py-1 text-left font-normal">{row.label}</th>
              <td className="py-1 font-medium">{row.value}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <table className="sr-only">
        <caption>
          Page model: every visible page and its position relative to the current page
        </caption>
        <thead>
          <tr>
            <th scope="col">Page</th>
            <th scope="col">Position</th>
            <th scope="col">Current</th>
          </tr>
        </thead>
        <tbody>
          {modelRows.map((row) => (
            <tr key={row.page}>
              <th scope="row">{row.page}</th>
              <td>{row.position}</td>
              <td>{row.isCurrent ? 'yes' : 'no'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
