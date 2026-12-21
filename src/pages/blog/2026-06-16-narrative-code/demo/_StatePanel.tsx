import React from 'react';
import type { DiscountView } from './_discountView';

type Props = { view: DiscountView };

export function StatePanel({ view }: Props) {
  return (
    <section className="rounded-none border border-border p-4" aria-labelledby="discount-state-heading">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 id="discount-state-heading" className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          Domain state
        </h3>
        <p className="text-sm text-muted-foreground" aria-live="polite">
          Discount <strong className="font-mono text-editorial">{view.discount}</strong>
        </p>
      </div>

      <table className="mt-3 w-full text-sm">
        <caption className="sr-only">The inputs and the derived discount</caption>
        <tbody>
          {view.rows.map((row) => (
            <tr key={row.label} className="border-b border-border last:border-0">
              <th scope="row" className="py-2 text-left font-medium">{row.label}</th>
              <td className={`py-2 text-right font-mono ${row.label === 'Discount' ? 'text-editorial' : 'text-muted-foreground'}`}>
                {row.value}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
