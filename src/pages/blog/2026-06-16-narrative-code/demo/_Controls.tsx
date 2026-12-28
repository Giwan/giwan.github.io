import React from 'react';

type Props = {
  premium: boolean;
  total: number;
  categories: string[];
  onPremiumChange: (value: boolean) => void;
  onTotalChange: (value: number) => void;
  onCategoryToggle: (category: string) => void;
  onReset: () => void;
};

const CATEGORIES = ['electronics', 'books', 'clothing'];
const inputClass =
  'focus-editorial rounded-none border border-control-border bg-background px-2 py-1 text-sm text-foreground';

export function Controls({
  premium,
  total,
  categories,
  onPremiumChange,
  onTotalChange,
  onCategoryToggle,
  onReset,
}: Props) {
  return (
    <fieldset className="rounded-none border border-control-border p-4">
      <legend className="px-1 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
        Cart inputs
      </legend>

      <div className="flex flex-wrap items-end gap-4">
        <label className="flex items-center gap-2 text-sm text-muted-foreground">
          <input
            type="checkbox"
            className="h-6 w-6 accent-[var(--color-editorial)]"
            checked={premium}
            onChange={(event) => onPremiumChange(event.target.checked)}
          />
          Premium member
        </label>

        <div className="flex flex-col gap-1">
          <label htmlFor="discount-total" className="text-sm text-muted-foreground">Cart total</label>
          <input
            id="discount-total"
            type="number"
            min={0}
            step={1}
            value={Number.isFinite(total) ? total : 0}
            onChange={(event) => onTotalChange(Number(event.target.value))}
            className={inputClass}
          />
        </div>

        <div className="flex flex-col gap-1">
          <span className="text-sm text-muted-foreground">Item categories</span>
          <div className="flex" role="group" aria-label="Item categories">
            {CATEGORIES.map((category) => (
              <label key={category} className="flex items-center gap-2 text-sm text-muted-foreground">
                <input
                  type="checkbox"
                  className="h-6 w-6 accent-[var(--color-editorial)]"
                  checked={categories.includes(category)}
                  onChange={() => onCategoryToggle(category)}
                />
                {category}
              </label>
            ))}
          </div>
        </div>

        <button
          type="button"
          className="focus-editorial rounded-none border border-control-border bg-background px-3 py-1.5 text-sm font-medium text-foreground transition-colors hover:border-editorial hover:text-editorial"
          onClick={onReset}
        >
          Reset
        </button>
      </div>
    </fieldset>
  );
}
