import React from 'react';
import type { SortKey } from '../_applicants';
import type { SortState } from './_simulation';
import { parseSortKey } from './_view';
import { buttonClass, fieldLabelClass, fieldsetClass, inputClass, legendClass } from './_styles';

type Props = {
  sort: SortState;
  onSortKeyChange: (key: SortKey | undefined) => void;
  onDirectionChange: (direction: 'asc' | 'desc') => void;
};

const KEYS: Array<{ value: string; label: string }> = [
  { value: 'none', label: 'Unsorted' },
  { value: 'experience', label: 'Experience' },
  { value: 'position', label: 'Position' },
  { value: 'dateOfApplication', label: 'Application date' },
];

export function SortControls({ sort, onSortKeyChange, onDirectionChange }: Props) {
  return (
    <fieldset className={fieldsetClass}>
      <legend className={legendClass}>Sort</legend>
      <div className="flex flex-wrap items-end gap-4">
        <div className="flex flex-col gap-1">
          <label htmlFor="applicant-sort" className={fieldLabelClass}>Sort by</label>
          <select
            id="applicant-sort"
            className={inputClass}
            value={sort.key ?? 'none'}
            onChange={(event) => onSortKeyChange(parseSortKey(event.target.value))}
          >
            {KEYS.map((key) => <option key={key.value} value={key.value}>{key.label}</option>)}
          </select>
        </div>
        <div className="flex" role="group" aria-label="Sort direction">
          {(['asc', 'desc'] as const).map((direction) => (
            <button
              key={direction}
              type="button"
              className={`${buttonClass} ${sort.direction === direction ? 'border-editorial text-editorial' : ''}`}
              aria-pressed={sort.direction === direction}
              onClick={() => onDirectionChange(direction)}
            >
              {direction === 'asc' ? 'Ascending' : 'Descending'}
            </button>
          ))}
        </div>
      </div>
    </fieldset>
  );
}
