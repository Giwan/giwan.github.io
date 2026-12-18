import { runPassed, summarizeRuns } from './_testSummary';

const result = (passed: boolean) => ({ passed, label: '', expected: '', actualValue: '', actual: () => '' as const });

describe('test summary', () => {
  it('counts scenarios and assertions from one shared predicate', () => {
    const runs = [
      { results: [result(true), result(true)] },
      { results: [result(true), result(false)] },
    ];

    expect(runPassed(runs[0].results)).toBe(true);
    expect(runPassed(runs[1].results)).toBe(false);
    expect(summarizeRuns(runs)).toEqual({ assertionCount: 4, passedCount: 3, scenarioCount: 1 });
  });
});
