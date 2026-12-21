import React from 'react';
import type { SegmentStats } from '../_segment';
import type { SentenceRow } from './_view';

type Props = {
  rows: SentenceRow[];
  stats: SegmentStats;
  error: string | null;
  isEmpty: boolean;
};

export function Results({ rows, stats, error, isEmpty }: Props) {
  return (
    <section className="rounded-none border border-border p-4" aria-labelledby="results-heading">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 id="results-heading" className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          Segments
        </h3>
        <p className="text-sm text-muted-foreground" aria-live="polite">
          <strong className="text-editorial">{stats.count}</strong> sentence{stats.count === 1 ? '' : 's'} ·{' '}
          {stats.characters} characters · {stats.averageLength} average
        </p>
      </div>

      <p className="mt-1 text-xs text-muted-foreground" aria-live="polite">
        Longest: {stats.longest || '—'} · Shortest: {stats.shortest || '—'}
      </p>

      {isEmpty && (
        <p className="mt-3 border-l-2 border-editorial bg-editorial px-3 py-2 text-sm font-medium text-editorial-foreground">
          Nothing to segment yet — type or paste some text above.
        </p>
      )}

      {error && (
        <p role="alert" className="mt-3 border-l-2 border-editorial pl-3 text-sm font-medium text-editorial">
          {error}
        </p>
      )}

      <table className="mt-3 w-full border-collapse text-sm">
        <caption className="sr-only">Sentences detected by Intl.Segmenter</caption>
        <thead>
          <tr className="border-b border-border text-left text-muted-foreground">
            <th scope="col" className="py-1 font-medium">#</th>
            <th scope="col" className="py-1 font-medium">Offset</th>
            <th scope="col" className="py-1 font-medium">Sentence</th>
            <th scope="col" className="py-1 text-right font-medium">Length</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id} className="border-b border-border last:border-0">
              <th scope="row" className="py-1 pr-3 text-left font-normal">{row.id}</th>
              <td className="py-1 pr-3">{row.index}</td>
              <td className="py-1">{row.text}</td>
              <td className="py-1 text-right">{row.length}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
