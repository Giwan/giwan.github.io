import React from 'react';
import type { HelperRow } from '../_visualData';

type Props = {
  rows: HelperRow[];
  dividend: number;
  divisor: number;
};

export function HelperPanel({ rows, dividend, divisor }: Props) {
  return (
    <section className="rounded-none border border-border p-4" aria-labelledby="helpers-heading">
      <h3 id="helpers-heading" className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
        The same inputs, other helpers
      </h3>
      <table className="mt-3 w-full text-sm">
        <caption className="sr-only">
          Pure helper results for {dividend} and {divisor}
        </caption>
        <thead>
          <tr className="border-b border-border text-left">
            <th scope="col" className="py-2 font-semibold">Helper</th>
            <th scope="col" className="py-2 font-semibold">Call</th>
            <th scope="col" className="py-2 font-semibold">Result</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.label} className="border-b border-border last:border-0">
              <th scope="row" className="py-2 font-medium">{row.label}</th>
              <td className="py-2 font-mono text-xs text-muted-foreground">{row.expression}</td>
              <td className="py-2 font-mono text-editorial">{row.value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
