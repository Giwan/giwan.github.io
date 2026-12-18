import React from 'react';
import { TimelineGrid } from './_TimelineGrid';
import { TimelineLines } from './_TimelineLines';
import { TimelineMarkers } from './_TimelineMarkers';
import { TimelineTable } from './_TimelineTable';
import { buildTimeline, TIMELINE } from './_timelineData';
import type { LogEntry } from './_types';

type Props = {
  entries: LogEntry[];
  products: string[];
};

export function TimelineChart({ entries, products }: Props) {
  const model = buildTimeline(entries, products);

  if (entries.length === 0) {
    return <p className="mt-3 text-sm text-muted-foreground">The timeline fills in as transitions are applied.</p>;
  }

  return (
    <section className="mt-4" aria-labelledby="timeline-heading">
      <h3 id="timeline-heading" className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
        Timeline — displayed quantity
      </h3>

      <svg
        viewBox={`0 0 ${TIMELINE.width} ${TIMELINE.height}`}
        className="mt-2 h-auto w-full"
        role="img"
        aria-label={`Step chart of displayed quantity across ${model.steps} transitions for ${products.join(' and ')}`}
      >
        <title>Displayed quantity over time</title>
        <desc>One line per product; accent markers show failed requests.</desc>
        <TimelineGrid grid={model.grid} max={model.max} />
        <TimelineLines model={model} products={products} />
        <TimelineMarkers model={model} />
      </svg>

      <TimelineTable model={model} products={products} />
    </section>
  );
}
