import React, { useMemo, useState } from 'react';
import {
  describePages,
  firstPage,
  isPageInputValid,
  lastPage,
  nextPage,
  previousPage,
} from '../_pageNumbers';
import { Controls } from './_Controls';
import { PageNav } from './_PageNav';
import { StatePanel } from './_StatePanel';

const INITIAL_TOTAL = 10;
const INITIAL_CURRENT = 1;

export function PaginationDemo() {
  const [total, setTotal] = useState(INITIAL_TOTAL);
  const [current, setCurrent] = useState(INITIAL_CURRENT);

  const summary = useMemo(() => describePages(current, total), [current, total]);
  const valid = isPageInputValid(current, total);

  const reset = () => {
    setTotal(INITIAL_TOTAL);
    setCurrent(INITIAL_CURRENT);
  };

  return (
    <div className="not-prose my-8 space-y-4 font-sans">
      <p className="text-sm text-muted-foreground">
        The article builds a five-button window by hand. Here the same window comes from one pure
        function. Change the totals, watch the ellipses appear, and check the disabled edges.
      </p>

      <Controls
        summary={summary}
        valid={valid}
        onTotalChange={setTotal}
        onCurrentChange={setCurrent}
        onReset={reset}
      />

      <PageNav
        summary={summary}
        onSelect={setCurrent}
        onFirst={() => setCurrent(firstPage())}
        onPrevious={() => setCurrent(previousPage(current, total))}
        onNext={() => setCurrent(nextPage(current, total))}
        onLast={() => setCurrent(lastPage(total))}
      />

      <StatePanel summary={summary} />
    </div>
  );
}

export default PaginationDemo;
