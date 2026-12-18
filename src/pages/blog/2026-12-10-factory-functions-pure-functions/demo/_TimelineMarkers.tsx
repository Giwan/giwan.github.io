import React from 'react';
import { displayedQuantity } from '../_basket';
import { timelineX, timelineY, type TimelineModel } from './_timelineData';

type Props = {
  model: TimelineModel;
};

export function TimelineMarkers({ model }: Props) {
  return (
    <g>
      {model.failures.map((mark) => (
        <circle
          key={`${mark.index}-${mark.productId}`}
          cx={timelineX(mark.index, model.steps)}
          cy={timelineY(displayedQuantity(model.snapshots[mark.index], mark.productId), model.max)}
          r={4}
          fill="var(--color-editorial)"
        />
      ))}
    </g>
  );
}
