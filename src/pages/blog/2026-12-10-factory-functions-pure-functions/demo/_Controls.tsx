import React from 'react';
import type { ApiMode } from './_types';

type Props = {
  mode: ApiMode;
  onModeChange: (mode: ApiMode) => void;
  failNext: boolean;
  onFailNextChange: (value: boolean) => void;
  canAdd: (productId: string) => boolean;
  canRace: boolean;
  onAdd: (productId: string) => void;
  onRace: () => void;
  onReset: () => void;
  inFlight: number;
};

const buttonClass =
  'focus-editorial rounded-none border border-control-border bg-background px-3 py-1.5 text-sm font-medium text-foreground transition-colors hover:border-editorial hover:text-editorial disabled:cursor-not-allowed disabled:opacity-50';

export function Controls({
  mode,
  onModeChange,
  failNext,
  onFailNextChange,
  canAdd,
  canRace,
  onAdd,
  onRace,
  onReset,
  inFlight,
}: Props) {
  const modes: ApiMode[] = ['instant', 'slow'];

  return (
    <fieldset className="rounded-none border border-control-border p-4">
      <legend className="px-1 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
        Controls
      </legend>

      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className={buttonClass} onClick={() => onAdd('bananas')} disabled={!canAdd('bananas')}>
          Add bananas
        </button>
        <button type="button" className={buttonClass} onClick={() => onAdd('milk')} disabled={!canAdd('milk')}>
          Add milk
        </button>
        <button type="button" className={buttonClass} onClick={onRace} disabled={inFlight > 0 || !canRace}>
          Race two banana adds
        </button>
        <button type="button" className={buttonClass} onClick={onReset}>Reset</button>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-4 text-sm">
        <div className="flex items-center gap-2">
          <span className="text-muted-foreground">Response time</span>
          <div className="flex" role="group" aria-label="Response time">
            {modes.map((option) => (
              <button
                key={option}
                type="button"
                className={`${buttonClass} ${mode === option ? 'border-editorial text-editorial' : ''}`}
                aria-pressed={mode === option}
                onClick={() => onModeChange(option)}
              >
                {option === 'instant' ? 'Instant' : 'Slow (900ms)'}
              </button>
            ))}
          </div>
        </div>

        <label className="flex items-center gap-2 text-muted-foreground">
          <input
            type="checkbox"
            className="h-6 w-6 accent-[var(--color-editorial)]"
            checked={failNext}
            onChange={(event) => onFailNextChange(event.target.checked)}
          />
          Fail next response
        </label>

        {inFlight > 0 && (
          <span className="text-muted-foreground" aria-live="polite">
            {inFlight} request{inFlight === 1 ? '' : 's'} in flight
          </span>
        )}
      </div>
    </fieldset>
  );
}
