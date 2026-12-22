/**
 * One scenario table consumed by both Jest (`test.each`) and the in-browser
 * test panel. A change here changes both, so the two cannot drift apart.
 */
import {
  resultsEqual,
  validateLoop,
  validateRecursive,
  type ValidationResult,
} from './_validate';

export type ExpectationValue = string | number | boolean | null;

export type Expectation = {
  label: string;
  actual: (result: ValidationResult) => ExpectationValue;
  expected: ExpectationValue;
};

export type Scenario = {
  name: string;
  description: string;
  urls: string[];
  expectations: Expectation[];
};

const DEPTH = 40;
const deepUrls: string[] = Array.from(
  { length: DEPTH },
  (_, index) => `https://deep-${index}.example.com/`,
);

export const validateScenarios: Scenario[] = [
  {
    name: 'Empty list',
    description: 'No URLs means no calls and a passing result.',
    urls: [],
    expectations: [
      { label: 'visited is 0', actual: (result) => result.visited, expected: 0 },
      { label: 'result passes', actual: (result) => result.passed, expected: true },
    ],
  },
  {
    name: 'All valid',
    description: 'Three secure URLs are accepted in order.',
    urls: ['https://mytoori.com', 'https://bbc.co.uk', 'https://news.ycombinator.com/'],
    expectations: [
      { label: 'visited is 3', actual: (result) => result.visited, expected: 3 },
      { label: 'accepted is 3', actual: (result) => result.accepted, expected: 3 },
      { label: 'stoppedAt is null', actual: (result) => result.stoppedAt, expected: null },
      { label: 'result passes', actual: (result) => result.passed, expected: true },
    ],
  },
  {
    name: 'First invalid stops',
    description: 'An insecure URL stops the walk; later URLs are never visited.',
    urls: ['https://good.example.com', 'http://insecure.example.com', 'https://never.example.com'],
    expectations: [
      { label: 'visited is 2', actual: (result) => result.visited, expected: 2 },
      { label: 'stoppedAt is index 1', actual: (result) => result.stoppedAt, expected: 1 },
      { label: 'result fails', actual: (result) => result.passed, expected: false },
    ],
  },
  {
    name: 'Mixed valid and invalid',
    description: 'A malformed entry after two good ones ends the walk.',
    urls: [
      'https://one.example.com',
      'https://two.example.com',
      'not-a-url',
      'https://four.example.com',
    ],
    expectations: [
      { label: 'visited is 3', actual: (result) => result.visited, expected: 3 },
      { label: 'accepted is 2', actual: (result) => result.accepted, expected: 2 },
      { label: 'stoppedAt is index 2', actual: (result) => result.stoppedAt, expected: 2 },
    ],
  },
  {
    name: 'Deep list',
    description: 'Forty secure URLs are walked without losing order.',
    urls: deepUrls,
    expectations: [
      { label: 'visited is 40', actual: (result) => result.visited, expected: 40 },
      { label: 'accepted is 40', actual: (result) => result.accepted, expected: 40 },
      { label: 'result passes', actual: (result) => result.passed, expected: true },
    ],
  },
  {
    name: 'Recursive and loop agree',
    description: 'Both strategies must produce identical results for the same input.',
    urls: ['https://a.example.com', 'ftp://bad.example.com', 'https://c.example.com'],
    expectations: [
      { label: 'visited is 2', actual: (result) => result.visited, expected: 2 },
      { label: 'stoppedAt is index 1', actual: (result) => result.stoppedAt, expected: 1 },
      { label: 'result fails', actual: (result) => result.passed, expected: false },
    ],
  },
];

export type ExpectationResult = Omit<Expectation, 'actual'> & { actualValue: ExpectationValue; passed: boolean };

export const runScenario = (scenario: Scenario): ExpectationResult[] => {
  const recursive = validateRecursive(scenario.urls);
  const loop = validateLoop(scenario.urls);

  const results: ExpectationResult[] = scenario.expectations.map((expectation) => {
    const actualValue = expectation.actual(recursive);
    return {
      label: expectation.label,
      expected: expectation.expected,
      actualValue,
      passed: actualValue === expectation.expected,
    };
  });

  const agree = resultsEqual(recursive, loop);
  return [
    ...results,
    {
      label: 'recursive result equals loop result',
      actualValue: agree,
      expected: true,
      passed: agree,
    },
  ];
};
