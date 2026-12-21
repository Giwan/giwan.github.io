import React, { useEffect, useMemo, useReducer } from 'react';
import { createApplicantApi } from '../_applicants';
import { createDemoActions } from './_demoActions';
import { createApplicantLoader } from './_loader';
import { demoReducer, initialDemoState } from './_simulation';
import { FilterControls } from './_FilterControls';
import { SortControls } from './_SortControls';
import { ResultsTable } from './_ResultsTable';
import { selectDemoView } from './_view';
import { buttonClass } from './_styles';

/** Wiring only: React holds state; factories own the API and async sequencing. */
export function ApplicantDemo() {
  const [state, dispatch] = useReducer(demoReducer, undefined, initialDemoState);

  const api = useMemo(
    () => createApplicantApi({
      delay: 700,
      onFailConsumed: () => dispatch({ type: 'fail-consumed' }),
    }),
    [],
  );
  const loader = useMemo(() => createApplicantLoader({ api, dispatch }), [api]);
  const actions = useMemo(
    () => createDemoActions({ api, dispatch, load: loader.load }),
    [api, loader],
  );
  const view = useMemo(() => selectDemoView(state), [state]);

  useEffect(() => { actions.reload(); }, [actions]);
  useEffect(() => () => api.cancelAll(), [api]);

  return (
    <div className="not-prose my-8 space-y-4 font-sans">
      <p className="text-sm text-muted-foreground">
        Filter and sort run as pure functions over the list the fake server returned.
        Check <em>Fail next request</em> and reload to see the error path — confirmed rows
        are never replaced by a stale response.
      </p>

      <fieldset className="rounded-none border border-border p-4">
        <legend className="px-1 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          Request
        </legend>
        <div className="flex flex-wrap items-center gap-4">
          <button type="button" className={buttonClass} onClick={actions.reload}>
            Reload applicants
          </button>
          <label className="flex items-center gap-2 text-sm text-muted-foreground">
            <input
              type="checkbox"
              className="h-4 w-4 accent-[var(--color-editorial)]"
              checked={state.failNext}
              onChange={(event) => actions.setFailNext(event.target.checked)}
            />
            Fail next request
          </label>
        </div>
      </fieldset>

      <FilterControls
        filters={state.filters}
        onNameChange={actions.setName}
        onPositionChange={actions.setPosition}
        onStatusChange={actions.setStatus}
        onClear={actions.clearFilters}
      />
      <SortControls
        sort={state.sort}
        onSortKeyChange={actions.setSortKey}
        onDirectionChange={actions.setSortDirection}
      />
      <ResultsTable view={view} status={state.status} error={state.error} />
    </div>
  );
}

export default ApplicantDemo;
