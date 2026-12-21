/**
 * Pure derivations for the demo. Nothing here imports React: the component
 * receives ready-to-render rows and never computes arithmetic inline.
 */
import { gcd, isMultipleOf, mod, normalise, remainder, wrapIndex } from './_modulo';

export type ModStep = {
  title: string;
  expression: string;
  result: number;
};

export type WrapRow = {
  slot: number;
  isResult: boolean;
  isRemainder: boolean;
};

export type HelperRow = {
  label: string;
  expression: string;
  value: string;
};

export type ModView = {
  dividend: number;
  divisor: number;
  result: number;
  rawRemainder: number;
  steps: ModStep[];
  rows: WrapRow[];
  helpers: HelperRow[];
};

export type InputCheck =
  | { ok: true; dividend: number; divisor: number }
  | { ok: false; message: string };

/** Validate the two text inputs before any arithmetic is attempted. */
export const validateInputs = (
  magnitude: number,
  negative: boolean,
  divisor: number,
): InputCheck => {
  if (!Number.isSafeInteger(magnitude) || magnitude < 0) {
    return { ok: false, message: 'Dividend must be a whole number of 0 or more.' };
  }
  if (!Number.isSafeInteger(divisor) || divisor < 1 || divisor > 12) {
    return { ok: false, message: 'Divisor must be a whole number between 1 and 12.' };
  }
  return {
    ok: true,
    dividend: negative && magnitude !== 0 ? -magnitude : magnitude,
    divisor,
  };
};

/** Show the remainder first, then the extra step modulo adds for negatives. */
export const explainMod = (value: number, divisor: number): ModStep[] => {
  const raw = remainder(value, divisor);
  const result = mod(value, divisor);
  const steps: ModStep[] = [
    { title: 'Divide and keep the remainder', expression: `${value} % ${divisor}`, result: raw },
  ];

  if (raw < 0) {
    steps.push({ title: 'Add one divisor', expression: `${raw} + ${divisor}`, result: raw + divisor });
    steps.push({
      title: 'Take the remainder again',
      expression: `(${raw} + ${divisor}) % ${divisor}`,
      result,
    });
  } else {
    steps.push({ title: 'Already in range', expression: `0 <= ${raw} < ${divisor}`, result });
  }

  return steps;
};

/** One row per slot; a negative remainder has no slot until it is shifted. */
export const wrapRows = (value: number, divisor: number): WrapRow[] => {
  const result = mod(value, divisor);
  const raw = remainder(value, divisor);
  return Array.from({ length: divisor }, (_, slot) => ({
    slot,
    isResult: slot === result,
    isRemainder: slot === raw,
  }));
};

/** Small read-only panel showing the other helpers from the same module. */
export const helperRows = (value: number, divisor: number): HelperRow[] => [
  {
    label: 'wrapIndex',
    expression: `wrapIndex(${value}, ${divisor})`,
    value: String(wrapIndex(value, divisor)),
  },
  {
    label: 'isMultipleOf',
    expression: `isMultipleOf(${value}, ${divisor})`,
    value: isMultipleOf(value, divisor) ? 'true' : 'false',
  },
  {
    label: 'gcd',
    expression: `gcd(${Math.abs(value)}, ${divisor})`,
    value: String(gcd(Math.abs(value), divisor)),
  },
  {
    label: 'normalise',
    expression: `normalise(${value}, 0, ${divisor})`,
    value: String(normalise(value, 0, divisor)),
  },
];

/** Derive the complete view from validated inputs in one pure call. */
export const deriveView = (dividend: number, divisor: number): ModView => ({
  dividend,
  divisor,
  result: mod(dividend, divisor),
  rawRemainder: remainder(dividend, divisor),
  steps: explainMod(dividend, divisor),
  rows: wrapRows(dividend, divisor),
  helpers: helperRows(dividend, divisor),
});
