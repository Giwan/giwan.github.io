import React from 'react';

type Props = {
  magnitude: string;
  divisor: string;
  negative: boolean;
  onMagnitudeChange: (value: string) => void;
  onDivisorChange: (value: string) => void;
  onNegativeChange: (value: boolean) => void;
};

const inputClass =
  'focus-editorial rounded-none border border-control-border bg-background px-2 py-1 text-sm text-foreground';

export function Controls({
  magnitude,
  divisor,
  negative,
  onMagnitudeChange,
  onDivisorChange,
  onNegativeChange,
}: Props) {
  return (
    <fieldset className="rounded-none border border-control-border p-4">
      <legend className="px-1 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
        Dividend and divisor
      </legend>

      <div className="flex flex-wrap items-end gap-4">
        <div className="flex flex-col gap-1">
          <label htmlFor="modulo-dividend" className="text-sm text-muted-foreground">
            Dividend (whole number)
          </label>
          <input
            id="modulo-dividend"
            type="number"
            min={0}
            step={1}
            value={magnitude}
            onChange={(event) => onMagnitudeChange(event.target.value)}
            className={inputClass}
          />
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="modulo-divisor" className="text-sm text-muted-foreground">
            Divisor (1–12)
          </label>
          <input
            id="modulo-divisor"
            type="number"
            min={1}
            max={12}
            step={1}
            value={divisor}
            onChange={(event) => onDivisorChange(event.target.value)}
            className={inputClass}
          />
        </div>

        <label className="flex items-center gap-2 text-sm text-muted-foreground">
          <input
            type="checkbox"
            className="h-6 w-6 accent-[var(--color-editorial)]"
            checked={negative}
            onChange={(event) => onNegativeChange(event.target.checked)}
          />
          Make dividend negative
        </label>
      </div>

      <p className="mt-3 text-sm text-muted-foreground">
        Effective dividend:{' '}
        <strong className="font-mono text-editorial">
          {negative && magnitude !== '0' ? `-${magnitude}` : magnitude}
        </strong>
      </p>
    </fieldset>
  );
}
