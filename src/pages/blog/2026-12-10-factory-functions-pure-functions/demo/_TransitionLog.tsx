import React from 'react';
import { totalItems } from '../_basket';
import { earliestAt, elapsedLabel } from './_logFormat';
import type { LogEntry } from './_types';

type Props = {
  entries: LogEntry[];
};

export function TransitionLog({ entries }: Props) {
  const firstAt = earliestAt(entries);

  return (
    <section className="rounded-none border border-border p-4" aria-labelledby="log-heading">
      <h3 id="log-heading" className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
        Transition log
      </h3>

      {entries.length === 0 ? (
        <p className="mt-3 text-sm text-muted-foreground">No transitions yet. Add a product to begin.</p>
      ) : (
        <ol className="mt-3 max-h-72 space-y-1 overflow-y-auto text-sm" aria-live="polite" aria-relevant="additions">
          {entries.map((entry) => (
            <li key={entry.id} className="flex flex-wrap items-baseline gap-x-3 border-b border-border py-1 last:border-0">
              <span className="font-mono text-xs text-muted-foreground">{elapsedLabel(entry.at, firstAt)}</span>
              <code className="text-foreground">{entry.label}</code>
              <span className="text-xs text-muted-foreground">total: {totalItems(entry.state)}</span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
