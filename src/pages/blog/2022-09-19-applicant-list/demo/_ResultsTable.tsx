import React from 'react';
import type { DemoView } from './_view';
import type { RequestStatus } from './_simulation';
import { SERVER_ERROR_MESSAGE } from '../_applicants';

type Props = {
  view: DemoView;
  status: RequestStatus;
  error: string | null;
};

/** Presentational: rows arrive ready to render; the hidden table matches them. */
export function ResultsTable({ view, status, error }: Props) {
  return (
    <section className="space-y-3" aria-labelledby="results-heading">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 id="results-heading" className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          Applicants
        </h3>
        <p className="text-sm text-muted-foreground" aria-live="polite">
          {status === 'loading' ? 'Loading applicants…' : `${view.resultCount} result${view.resultCount === 1 ? '' : 's'}`}
        </p>
      </div>

      {status === 'error' && (
        <p role="alert" className="rounded-none border border-editorial bg-editorial px-3 py-2 text-sm text-editorial-foreground">
          {error ?? SERVER_ERROR_MESSAGE}
        </p>
      )}

      <div className="overflow-x-auto rounded-none border border-border">
        <table className="w-full text-sm">
          <caption className="sr-only">Applicants after filtering and sorting</caption>
          <thead>
            <tr className="border-b border-border text-left">
              <th scope="col" className="px-3 py-2 font-semibold">Name</th>
              <th scope="col" className="px-3 py-2 font-semibold">Position</th>
              <th scope="col" className="px-3 py-2 font-semibold">Experience</th>
              <th scope="col" className="px-3 py-2 font-semibold">Applied</th>
              <th scope="col" className="px-3 py-2 font-semibold">Status</th>
            </tr>
          </thead>
          <tbody>
            {view.rows.map((row) => (
              <tr key={row.id} className="border-b border-border last:border-0">
                <th scope="row" className="px-3 py-2 font-medium">{row.name}</th>
                <td className="px-3 py-2 text-muted-foreground">{row.position}</td>
                <td className="px-3 py-2 text-muted-foreground">{row.experience} yrs</td>
                <td className="px-3 py-2 text-muted-foreground">{row.dateOfApplication}</td>
                <td className="px-3 py-2 text-muted-foreground">{row.status}</td>
              </tr>
            ))}
            {view.rows.length === 0 && status !== 'loading' && (
              <tr><td colSpan={5} className="px-3 py-6 text-center text-muted-foreground">No applicants match these filters.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <table className="sr-only">
        <caption>Summary of the visible results</caption>
        <thead><tr><th scope="col">Count</th><th scope="col">Value</th></tr></thead>
        <tbody>
          <tr><th scope="row">Total</th><td>{view.summary.total}</td></tr>
          <tr><th scope="row">Approved</th><td>{view.summary.approved}</td></tr>
          <tr><th scope="row">Rejected</th><td>{view.summary.rejected}</td></tr>
          <tr><th scope="row">Waiting</th><td>{view.summary.waiting}</td></tr>
        </tbody>
      </table>
    </section>
  );
}
