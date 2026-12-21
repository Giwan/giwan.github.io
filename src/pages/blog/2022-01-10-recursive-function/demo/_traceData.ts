import type { TraceEntry, ValidationResult } from '../_validate';

export type TraceRow = {
  key: string;
  step: number;
  url: string;
  outcome: 'accepted' | 'rejected';
  reason: TraceEntry['reason'];
  detail: string;
};

export type SummaryRow = {
  label: string;
  value: string;
};

const REASON_TEXT: Record<TraceEntry['reason'], string> = {
  secure: 'valid https URL',
  empty: 'empty entry',
  malformed: 'not a valid URL',
  insecure: 'insecure protocol',
};

/** Derive presentational rows from a result; no computation lives in JSX. */
export const traceRows = (result: ValidationResult): TraceRow[] =>
  result.trace.map((entry) => ({
    key: `${entry.index}`,
    step: entry.index + 1,
    url: entry.url || '(empty)',
    outcome: entry.action === 'accept' ? 'accepted' : 'rejected',
    reason: entry.reason,
    detail: REASON_TEXT[entry.reason],
  }));

export const summaryRows = (result: ValidationResult): SummaryRow[] => [
  { label: 'URLs visited', value: String(result.visited) },
  { label: 'Accepted', value: String(result.accepted) },
  { label: 'Stopped at', value: result.stoppedAt === null ? 'end of list' : `index ${result.stoppedAt}` },
  { label: 'Outcome', value: result.passed ? 'pass' : 'fail' },
];
