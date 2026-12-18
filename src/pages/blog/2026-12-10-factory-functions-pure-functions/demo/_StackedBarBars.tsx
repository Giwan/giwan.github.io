import React from 'react';
import type { BasketRow } from './_chartData';

export const BAR_CHART_WIDTH = 640;
const ROW_HEIGHT = 44;
const LABEL_WIDTH = 90;
const RIGHT_GUTTER = 70;
const BAR_WIDTH = BAR_CHART_WIDTH - LABEL_WIDTH - RIGHT_GUTTER;

export const barChartHeight = (rowCount: number) => rowCount * ROW_HEIGHT + 16;

type Props = {
  rows: BasketRow[];
  max: number;
};

export function StackedBarBars({ rows, max }: Props) {
  return (
    <g>
      {rows.map((row, index) => {
        const top = 8 + index * ROW_HEIGHT;
        const confirmedWidth = (row.confirmed / max) * BAR_WIDTH;
        const pendingWidth = (row.pending / max) * BAR_WIDTH;

        return (
          <g key={row.productId}>
            <text x={0} y={top + 18} className="fill-[var(--color-foreground)] text-xs">{row.productId}</text>
            <rect x={LABEL_WIDTH} y={top} width={BAR_WIDTH} height={22} fill="var(--color-muted)" opacity={0.35} />
            <rect x={LABEL_WIDTH} y={top} width={confirmedWidth} height={22} fill="var(--color-editorial)" />
            <rect x={LABEL_WIDTH + confirmedWidth} y={top} width={pendingWidth} height={22} fill="var(--color-muted-foreground)" />
            <text x={LABEL_WIDTH + BAR_WIDTH + 8} y={top + 16} className="fill-[var(--color-foreground)] text-xs">
              {row.confirmed} + {row.pending}
            </text>
          </g>
        );
      })}
    </g>
  );
}
