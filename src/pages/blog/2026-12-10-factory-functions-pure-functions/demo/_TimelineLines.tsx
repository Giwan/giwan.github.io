import React from 'react';
import { displayedQuantity } from '../_basket';
import { TIMELINE, timelineX, timelineY, type TimelineModel } from './_timelineData';

type Props = {
  model: TimelineModel;
  products: string[];
};

export function TimelineLines({ model, products }: Props) {
  return (
    <g>
      {products.map((productId, lane) => (
        <g key={productId}>
          <polyline
            points={model.snapshots
              .map((state, index) => `${timelineX(index, model.steps)},${timelineY(displayedQuantity(state, productId), model.max)}`)
              .join(' ')}
            fill="none"
            stroke={lane === 0 ? 'var(--color-editorial)' : 'var(--color-muted-foreground)'}
            strokeWidth={2}
          />
          <text
            x={TIMELINE.left + 6 + lane * 90}
            y={TIMELINE.top + 10 + lane * 14}
            className="fill-[var(--color-foreground)] text-[10px]"
          >
            {productId}
          </text>
        </g>
      ))}
    </g>
  );
}
