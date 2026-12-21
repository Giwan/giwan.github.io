import { runScenario, validateScenarios } from './_validate.scenarios';
import {
  checkUrl,
  resultsEqual,
  validate,
  validateLoop,
  validateRecursive,
} from './_validate';

describe('shared validation scenarios', () => {
  test.each(validateScenarios.map((scenario) => [scenario.name, scenario] as const))(
    '%s',
    (_name, scenario) => {
      const results = runScenario(scenario);
      results.forEach((result) => {
        expect(result.actualValue).toBe(result.expected);
      });
    },
  );
});

describe('checkUrl', () => {
  it('accepts a well-formed https URL', () => {
    expect(checkUrl('https://example.com')).toEqual({
      url: 'https://example.com',
      ok: true,
      reason: 'secure',
    });
  });

  it('rejects empty, malformed and insecure URLs', () => {
    expect(checkUrl('   ').reason).toBe('empty');
    expect(checkUrl('example.com').reason).toBe('malformed');
    expect(checkUrl('http://example.com').reason).toBe('insecure');
  });
});

describe('the first invalid URL stops the walk', () => {
  const urls = [
    'https://a.example.com',
    'https://b.example.com',
    'ftp://c.example.com',
    'https://d.example.com',
  ];

  it('stops the recursive walk', () => {
    const result = validateRecursive(urls);
    expect(result.stoppedAt).toBe(2);
    expect(result.visited).toBe(3);
    expect(result.accepted).toBe(2);
    expect(result.passed).toBe(false);
  });

  it('stops the loop walk', () => {
    const result = validateLoop(urls);
    expect(result.stoppedAt).toBe(2);
    expect(result.visited).toBe(3);
    expect(result.accepted).toBe(2);
    expect(result.passed).toBe(false);
  });
});

describe('recursive / loop equivalence', () => {
  it('agrees for every shared scenario', () => {
    validateScenarios.forEach((scenario) => {
      expect(resultsEqual(validateRecursive(scenario.urls), validateLoop(scenario.urls))).toBe(true);
    });
  });

  it('validate dispatches to the requested strategy', () => {
    const urls = ['https://a.example.com', 'not-a-url'];
    expect(validate(urls, 'recursive')).toEqual(validateRecursive(urls));
    expect(validate(urls, 'loop')).toEqual(validateLoop(urls));
  });
});
