import React from 'react';
import { TIMELINE, timelineY } from './_timelineData';

type Props = {
  grid: number[];
  max: number;
};

export function TimelineGrid({ grid, max }: Props) {
  return (
    <g>
      {grid.map((value) => (
        <g key={value}>
          <line
            x1={TIMELINE.left}
            x2={TIMELINE.width - TIMELINE.right}
            y1={timelineY(value, max)}
            y2={timelineY(value, max)}
            stroke="var(--color-border)"
            strokeWidth={1}
          />
          <text x={TIMELINE.left - 8} y={timelineY(value, max) + 4} textAnchor="end" className="fill-[var(--color-muted-foreground)] text-[10px]">
            {value}
          </text>
        </g>
      ))}
      <text x={TIMELINE.left} y={TIMELINE.height - 8} className="fill-[var(--color-muted-foreground)] text-[10px]">start</text>
      <text x={TIMELINE.width - TIMELINE.right} y={TIMELINE.height - 8} textAnchor="end" className="fill-[var(--color-muted-foreground)] text-[10px]">now</text>
    </g>
  );
}
