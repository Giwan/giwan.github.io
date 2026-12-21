import React from 'react';
import type { WrapRow } from '../_visualData';
import { WrapTable } from './_WrapTable';

type Props = {
  divisor: number;
  rows: WrapRow[];
};

/** Presentational: every slot comes from the pure wrapRows helper. */
export function WrapGrid({ divisor, rows }: Props) {
  const labels = rows
    .map((row) => `slot ${row.slot}${row.isResult ? ' holds the modulo result' : ''}${row.isRemainder ? ' holds the raw remainder' : ''}`)
    .join('; ');

  return (
    <section className="rounded-none border border-border p-4" aria-labelledby="wrap-heading">
      <h3 id="wrap-heading" className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
        Wrap-around slots
      </h3>
      <div
        role="img"
        aria-label={`${divisor} slots numbered 0 to ${divisor - 1}. ${labels}.`}
        className="mt-3 flex flex-wrap gap-2"
      >
        {rows.map((row) => (
          <div
            key={row.slot}
            aria-hidden="true"
            className={`flex h-10 w-10 items-center justify-center rounded-none border font-mono text-sm ${
              row.isResult
                ? 'border-editorial bg-editorial text-editorial-foreground'
                : row.isRemainder
                  ? 'border-border bg-muted text-muted-foreground'
                  : 'border-border bg-background text-foreground'
            }`}
          >
            {row.slot}
          </div>
        ))}
      </div>
      <WrapTable rows={rows} />
    </section>
  );
}
