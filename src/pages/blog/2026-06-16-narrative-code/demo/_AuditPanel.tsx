import React from 'react';
import type { DiscountAuditEntry } from '../_discount';

type Props = {
  entries: DiscountAuditEntry[];
  onClear: () => void;
};

export function AuditPanel({ entries, onClear }: Props) {
  return (
    <section className="rounded-none border border-border p-4" aria-labelledby="audit-heading">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 id="audit-heading" className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          Transition log
        </h3>
        <button
          type="button"
          className="focus-editorial text-xs font-bold uppercase tracking-widest text-editorial hover:underline"
          onClick={onClear}
        >
          Clear
        </button>
      </div>

      <ol role="log" aria-live="polite" className="mt-3 space-y-2 text-sm">
        {entries.length === 0 && (
          <li className="text-muted-foreground">No transitions yet. Change an input above.</li>
        )}
        {entries.map((entry) => (
          <li key={entry.id} className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border pb-2 last:border-0">
            <span className="font-mono text-foreground">{entry.label}</span>
            <span className="font-mono text-xs text-muted-foreground">{entry.kind}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
