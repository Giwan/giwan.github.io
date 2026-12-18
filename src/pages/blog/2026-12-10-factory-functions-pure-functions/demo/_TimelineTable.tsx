import React from 'react';
import { displayedQuantity } from '../_basket';
import type { TimelineModel } from './_timelineData';

type Props = {
  model: TimelineModel;
  products: string[];
};

export function TimelineTable({ model, products }: Props) {
  return (
    <table className="sr-only">
      <caption>Displayed quantity at each transition, including the initial state</caption>
      <thead>
        <tr>
          <th scope="col">Transition</th>
          {products.map((productId) => <th key={productId} scope="col">{productId}</th>)}
        </tr>
      </thead>
      <tbody>
        {model.snapshots.map((state, index) => (
          <tr key={index}>
            <th scope="row">{index === 0 ? 'start' : `step ${index}`}</th>
            {products.map((productId) => (
              <td key={productId}>{displayedQuantity(state, productId)}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
