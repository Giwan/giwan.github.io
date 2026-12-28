import React from 'react';
import { LOCALES } from './_state';

type Props = {
  text: string;
  locale: string;
  protectAbbreviations: boolean;
  onTextChange: (value: string) => void;
  onLocaleChange: (value: string) => void;
  onProtectAbbreviationsChange: (value: boolean) => void;
  onReset: () => void;
};

const buttonClass =
  'focus-editorial rounded-none border border-control-border bg-background px-3 py-1.5 text-sm font-medium text-foreground transition-colors hover:border-editorial hover:text-editorial';

export function Controls({
  text,
  locale,
  protectAbbreviations,
  onTextChange,
  onLocaleChange,
  onProtectAbbreviationsChange,
  onReset,
}: Props) {
  return (
    <fieldset className="rounded-none border border-control-border p-4">
      <legend className="px-1 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
        Input and settings
      </legend>

      <label htmlFor="segment-text" className="block text-sm font-medium text-foreground">
        Text to segment
      </label>
      <textarea
        id="segment-text"
        aria-label="Text to segment"
        rows={8}
        className="focus-editorial mt-2 w-full rounded-none border border-control-border bg-background p-3 font-mono text-sm text-foreground"
        value={text}
        onChange={(event) => onTextChange(event.target.value)}
      />

      <div className="mt-4 flex flex-wrap items-end gap-4">
        <div>
          <label htmlFor="segment-locale" className="block text-sm font-medium text-foreground">
            Locale
          </label>
          <select
            id="segment-locale"
            aria-label="Locale"
            className="focus-editorial mt-1 rounded-none border border-control-border bg-background px-2 py-1.5 text-sm"
            value={locale}
            onChange={(event) => onLocaleChange(event.target.value)}
          >
            {LOCALES.map(({ code, label }) => (
              <option key={code} value={code}>
                {label} ({code})
              </option>
            ))}
          </select>
        </div>

        <label className="flex items-center gap-2 text-sm text-muted-foreground">
          <input
            type="checkbox"
            className="h-6 w-6 accent-[var(--color-editorial)]"
            checked={protectAbbreviations}
            onChange={(event) => onProtectAbbreviationsChange(event.target.checked)}
          />
          Protect abbreviations
        </label>

        <button type="button" className={buttonClass} onClick={onReset}>
          Reset
        </button>
      </div>
    </fieldset>
  );
}
