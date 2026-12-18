import React from 'react';
import type { BasketRow } from './_chartData';

type Props = {
  rows: BasketRow[];
};

export function StackedBarTable({ rows }: Props) {
  return (
    <table className="sr-only">
      <caption>Confirmed and pending units by product</caption>
      <thead>
        <tr><th scope="col">Product</th><th scope="col">Confirmed</th><th scope="col">Pending</th></tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.productId}>
            <th scope="row">{row.productId}</th>
            <td>{row.confirmed}</td>
            <td>{row.pending}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
