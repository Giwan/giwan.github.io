import React from 'react';
import type { PageSummary } from '../_pageNumbers';
import { statusMessage, validationMessage } from './_stateRows';

type Props = {
  summary: PageSummary;
  valid: boolean;
  onTotalChange: (value: number) => void;
  onCurrentChange: (value: number) => void;
  onReset: () => void;
};

const inputClass =
  'focus-editorial w-20 rounded-none border border-control-border bg-background px-2 py-1 text-sm text-foreground';
const buttonClass =
  'focus-editorial rounded-none border border-control-border bg-background px-3 py-1.5 text-sm font-medium text-foreground transition-colors hover:border-editorial hover:text-editorial';

export function Controls({ summary, valid, onTotalChange, onCurrentChange, onReset }: Props) {
  return (
    <fieldset className="rounded-none border border-control-border p-4">
      <legend className="px-1 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
        Controls
      </legend>

      <div className="flex flex-wrap items-end gap-4 text-sm">
        <label className="flex flex-col gap-1 text-muted-foreground">
          Total pages
          <input
            type="number"
            className={inputClass}
            value={summary.total}
            aria-label="Total pages"
            onChange={(event) => onTotalChange(event.target.valueAsNumber)}
          />
        </label>

        <label className="flex flex-col gap-1 text-muted-foreground">
          Current page
          <input
            type="number"
            className={inputClass}
            value={summary.current}
            aria-label="Current page"
            onChange={(event) => onCurrentChange(event.target.valueAsNumber)}
          />
        </label>

        <button type="button" className={buttonClass} onClick={onReset}>
          Reset to 10 / 1
        </button>
      </div>

      <p className="mt-3 text-sm text-muted-foreground" aria-live="polite">
        {statusMessage(summary, valid)}
      </p>

      {!valid && (
        <p role="alert" className="mt-2 flex flex-wrap items-center gap-2 text-sm text-editorial">
          <span className="bg-editorial px-2 py-0.5 text-xs font-semibold uppercase tracking-wide text-editorial-foreground">
            Invalid input
          </span>
          {validationMessage(summary)}
        </p>
      )}
    </fieldset>
  );
}
