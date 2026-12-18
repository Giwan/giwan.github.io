import React from 'react';
import { totalItems, type BasketState } from '../_basket';
import { basketRows } from './_chartData';

type Props = {
  state: BasketState;
  products: string[];
};

export function StatePanel({ state, products }: Props) {
  const rows = basketRows(state, products);

  return (
    <section className="rounded-none border border-border p-4" aria-labelledby="state-panel-heading">
      <div className="flex items-baseline justify-between gap-4">
        <h3 id="state-panel-heading" className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          State
        </h3>
        <p className="text-sm text-muted-foreground">
          Badge (<code>totalItems</code>): <strong className="text-editorial">{totalItems(state)}</strong>
        </p>
      </div>

      <table className="mt-3 w-full border-collapse text-sm">
        <caption className="sr-only">Basket quantities by product</caption>
        <thead>
          <tr className="border-b border-border text-left text-muted-foreground">
            <th scope="col" className="py-1 font-medium">Product</th>
            <th scope="col" className="py-1 font-medium">Confirmed</th>
            <th scope="col" className="py-1 font-medium">Pending</th>
            <th scope="col" className="py-1 font-medium">Displayed</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.productId} className="border-b border-border last:border-0">
              <th scope="row" className="py-1 text-left font-normal">{row.productId}</th>
              <td className="py-1">{row.confirmed}</td>
              <td className="py-1">{row.pending}</td>
              <td className="py-1 font-semibold">{row.displayed}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {state.error && (
        <p role="alert" className="mt-3 border-l-2 border-editorial pl-3 text-sm font-medium text-editorial">
          {state.error}
        </p>
      )}
    </section>
  );
}
