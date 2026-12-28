import React from 'react';
import type { Strategy } from '../_validate';

type Props = {
  strategy: Strategy;
  urls: string[];
  onStrategyChange: (strategy: Strategy) => void;
  onUrlChange: (index: number, value: string) => void;
  onAddUrl: () => void;
  onRemoveUrl: (index: number) => void;
  onReset: () => void;
};

const buttonClass =
  'focus-editorial rounded-none border border-control-border bg-background px-3 py-1.5 text-sm font-medium text-foreground transition-colors hover:border-editorial hover:text-editorial';

const strategies: Strategy[] = ['recursive', 'loop'];

export function Controls({
  strategy,
  urls,
  onStrategyChange,
  onUrlChange,
  onAddUrl,
  onRemoveUrl,
  onReset,
}: Props) {
  return (
    <fieldset className="rounded-none border border-control-border p-4">
      <legend className="px-1 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
        Controls
      </legend>

      <div className="flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Strategy</span>
          <div className="flex" role="group" aria-label="Validation strategy">
            {strategies.map((option) => (
              <button
                key={option}
                type="button"
                className={`${buttonClass} ${strategy === option ? 'border-editorial text-editorial' : ''}`}
                aria-pressed={strategy === option}
                onClick={() => onStrategyChange(option)}
              >
                {option === 'recursive' ? 'Recursive' : 'Loop'}
              </button>
            ))}
          </div>
        </div>

        <div className="flex gap-2">
          <button type="button" className={buttonClass} onClick={onAddUrl}>
            Add URL
          </button>
          <button type="button" className={buttonClass} onClick={onReset}>
            Reset
          </button>
        </div>
      </div>

      <div className="mt-4 space-y-2">
        {urls.map((url, index) => (
          <div key={index} className="flex items-center gap-2">
            <label htmlFor={`url-${index}`} className="w-16 shrink-0 text-sm text-muted-foreground">
              URL {index + 1}
            </label>
            <input
              id={`url-${index}`}
              type="text"
              value={url}
              onChange={(event) => onUrlChange(index, event.target.value)}
              className="focus-editorial min-w-0 flex-1 rounded-none border border-control-border bg-background px-2 py-1 font-mono text-sm"
            />
            <button
              type="button"
              className={`${buttonClass} px-2`}
              aria-label={`Remove URL ${index + 1}`}
              onClick={() => onRemoveUrl(index)}
            >
              &times;
            </button>
          </div>
        ))}
        {urls.length === 0 && <p className="text-sm text-muted-foreground">No URLs. Add one to begin.</p>}
      </div>
    </fieldset>
  );
}
