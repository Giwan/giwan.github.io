import type { ExpectationResult } from '../_validate.scenarios';

export type RunSummary = {
  assertionCount: number;
  passedCount: number;
  scenarioCount: number;
};

export const runPassed = (results: ExpectationResult[]): boolean =>
  results.every((result) => result.passed);

export const summarizeRuns = (runs: { results: ExpectationResult[] }[]): RunSummary => ({
  assertionCount: runs.reduce((total, run) => total + run.results.length, 0),
  passedCount: runs.reduce(
    (total, run) => total + run.results.filter((result) => result.passed).length,
    0,
  ),
  scenarioCount: runs.filter((run) => runPassed(run.results)).length,
});
