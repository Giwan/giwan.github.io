import {
  ERROR_MESSAGE,
  addOptimistic,
  canAdd,
  confirmAdd,
  displayedQuantity,
  emptyBasket,
  failAdd,
  pendingIds,
  totalItems,
  type BasketState,
  type Transition,
} from './_basket';

export type ExpectationValue = string | number | boolean | null;

export type Expectation = {
  label: string;
  actual: (state: BasketState) => ExpectationValue;
  expected: ExpectationValue;
};

export type Scenario = {
  name: string;
  description: string;
  steps: Transition[];
  expectations: Expectation[];
};

const add = (productId: string): Transition => (state) => addOptimistic(state, productId);
const confirm = (productId: string, confirmedQty: number): Transition => (state) =>
  confirmAdd(state, productId, confirmedQty);
const fail = (productId: string): Transition => (state) => failAdd(state, productId);

export const basketScenarios: Scenario[] = [
  {
    name: 'A late failure leaves other products alone',
    description: 'One add fails after another product succeeds; confirmed quantities survive.',
    steps: [add('yoghurt'), add('bananas'), confirm('bananas', 1), fail('yoghurt')],
    expectations: [
      { label: "bananas still shows 1", actual: (s) => displayedQuantity(s, 'bananas'), expected: 1 },
      { label: 'yoghurt shows 0', actual: (s) => displayedQuantity(s, 'yoghurt'), expected: 0 },
      { label: 'the error is recorded', actual: (s) => s.error, expected: ERROR_MESSAGE },
    ],
  },
  {
    name: 'Two adds for one product keep both deltas',
    description: 'Two rapid clicks resolve in order; the first confirmation releases one delta, not all of them.',
    steps: [add('bananas'), add('bananas'), confirm('bananas', 1), confirm('bananas', 2)],
    expectations: [
      { label: 'bananas shows 2 throughout', actual: (s) => displayedQuantity(s, 'bananas'), expected: 2 },
      { label: 'no deltas remain', actual: (s) => pendingIds(s).length, expected: 0 },
      { label: 'no error', actual: (s) => s.error, expected: null },
    ],
  },
  {
    name: 'A failure releases only one delta',
    description: 'With two banana adds in flight, one rejection leaves the other delta visible.',
    steps: [add('bananas'), add('bananas'), fail('bananas')],
    expectations: [
      { label: 'bananas shows 1', actual: (s) => displayedQuantity(s, 'bananas'), expected: 1 },
      { label: 'one delta remains', actual: (s) => pendingIds(s).length, expected: 1 },
    ],
  },
  {
    name: 'The cap allows an add at 98',
    description: 'The pure canAdd read is true below the ceiling.',
    steps: [confirm('bananas', 98)],
    expectations: [
      { label: 'canAdd is true', actual: (s) => canAdd(s, 'bananas'), expected: true },
      { label: 'bananas shows 98', actual: (s) => displayedQuantity(s, 'bananas'), expected: 98 },
    ],
  },
  {
    name: 'The cap blocks an add at 99',
    description: 'The original > 99 guard allowed reaching 100; canAdd removes that off-by-one.',
    steps: [confirm('bananas', 99)],
    expectations: [{ label: 'canAdd is false', actual: (s) => canAdd(s, 'bananas'), expected: false }],
  },
  {
    name: 'The badge counts units, not keys',
    description: 'Two bananas and one milk are three items, not two.',
    steps: [
      add('bananas'),
      add('bananas'),
      confirm('bananas', 1),
      confirm('bananas', 2),
      add('milk'),
      confirm('milk', 1),
    ],
    expectations: [
      { label: 'badge total is 3', actual: (s) => totalItems(s), expected: 3 },
      { label: 'bananas shows 2', actual: (s) => displayedQuantity(s, 'bananas'), expected: 2 },
    ],
  },
  {
    name: 'The next attempt clears the error',
    description: 'The optimistic transition clears the message left by a failed add.',
    steps: [add('bananas'), fail('bananas'), add('milk')],
    expectations: [
      { label: 'error is cleared', actual: (s) => s.error, expected: null },
      { label: 'milk shows 1', actual: (s) => displayedQuantity(s, 'milk'), expected: 1 },
    ],
  },
];

export type ExpectationResult = Expectation & { actualValue: ExpectationValue; passed: boolean };

export const runScenario = (scenario: Scenario) => {
  const state = scenario.steps.reduce((current, step) => step(current), emptyBasket());
  const results: ExpectationResult[] = scenario.expectations.map((expectation) => {
    const actualValue = expectation.actual(state);
    return { ...expectation, actualValue, passed: actualValue === expectation.expected };
  });
  return { state, results };
};
