import React from 'react';
import { totalItems, type BasketState } from '../_basket';
import { basketRows, basketRowsMax } from './_chartData';
import { BAR_CHART_WIDTH, StackedBarBars, barChartHeight } from './_StackedBarBars';
import { StackedBarLegend } from './_StackedBarLegend';
import { StackedBarTable } from './_StackedBarTable';

type Props = {
  state: BasketState;
  products: string[];
};

export function StackedBar({ state, products }: Props) {
  const rows = basketRows(state, products);
  const max = basketRowsMax(rows);

  return (
    <section className="mt-4" aria-labelledby="stacked-bar-heading">
      <h3 id="stacked-bar-heading" className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
        Server truth vs optimistic delta
      </h3>

      <svg
        viewBox={`0 0 ${BAR_CHART_WIDTH} ${barChartHeight(rows.length)}`}
        className="mt-2 h-auto w-full"
        role="img"
        aria-label={`Stacked bars of confirmed and pending units; total ${totalItems(state)}`}
      >
        <title>Confirmed and pending units by product</title>
        <desc>Solid bars are server-confirmed; lighter bars are still in flight.</desc>
        <StackedBarBars rows={rows} max={max} />
      </svg>

      <StackedBarLegend />
      <StackedBarTable rows={rows} />
    </section>
  );
}
