import React from 'react';
import type { Filters } from '../_applicants';
import { buttonClass, fieldLabelClass, fieldsetClass, inputClass, legendClass } from './_styles';

type Props = {
  filters: Filters;
  onNameChange: (value: string) => void;
  onPositionChange: (value: string) => void;
  onStatusChange: (value: string) => void;
  onClear: () => void;
};

const STATUSES = ['all', 'approved', 'rejected', 'waiting'];

export function FilterControls({
  filters,
  onNameChange,
  onPositionChange,
  onStatusChange,
  onClear,
}: Props) {
  return (
    <fieldset className={fieldsetClass}>
      <legend className={legendClass}>Filters</legend>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="flex flex-col gap-1">
          <label htmlFor="applicant-name" className={fieldLabelClass}>Name</label>
          <input
            id="applicant-name"
            type="search"
            className={inputClass}
            value={filters.name}
            placeholder="First or last name"
            onChange={(event) => onNameChange(event.target.value)}
          />
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="applicant-position" className={fieldLabelClass}>Position</label>
          <input
            id="applicant-position"
            type="search"
            className={inputClass}
            value={filters.position}
            placeholder="e.g. Engineer"
            onChange={(event) => onPositionChange(event.target.value)}
          />
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="applicant-status" className={fieldLabelClass}>Status</label>
          <select
            id="applicant-status"
            className={inputClass}
            value={filters.status}
            onChange={(event) => onStatusChange(event.target.value)}
          >
            {STATUSES.map((status) => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>
        </div>
      </div>

      <button type="button" className={`${buttonClass} mt-3`} onClick={onClear}>
        Clear filters
      </button>
    </fieldset>
  );
}
