/**
 * Modulo arithmetic, framework-free.
 *
 * JavaScript's `%` is a *remainder* operator: the result takes the sign of the
 * dividend, so `-7 % 3` is `-1`. Mathematical modulo takes the sign of the
 * divisor, so a positive divisor always yields a value in `[0, divisor)`.
 *
 * Every helper here is pure: values in, values out, no React, no side effects.
 */

const assertFinite = (value: number, name: string): void => {
  if (!Number.isFinite(value)) {
    throw new RangeError(`${name} must be a finite number`);
  }
};

const assertPositiveDivisor = (divisor: number): void => {
  assertFinite(divisor, 'divisor');
  if (divisor <= 0) {
    throw new RangeError('divisor must be greater than zero');
  }
};

const assertPositiveInteger = (value: number, name: string): void => {
  if (!Number.isSafeInteger(value) || value <= 0) {
    throw new RangeError(`${name} must be a positive integer`);
  }
};

const assertNonNegativeInteger = (value: number, name: string): void => {
  if (!Number.isSafeInteger(value) || value < 0) {
    throw new RangeError(`${name} must be a non-negative integer`);
  }
};

/** JavaScript remainder. The sign follows the dividend: `remainder(-7, 3)` is `-1`. */
export const remainder = (value: number, divisor: number): number => {
  assertFinite(value, 'value');
  assertPositiveDivisor(divisor);
  const result = value % divisor;
  // `-8 % 4` is `-0`; return ordinary zero so callers never see a signed zero.
  return result === 0 ? 0 : result;
};

/** Mathematical modulo. The sign follows the divisor: `mod(-7, 3)` is `2`. */
export const mod = (value: number, divisor: number): number => {
  const result = remainder(value, divisor);
  return (result + divisor) % divisor;
};

/** Wrap a possibly out-of-range index into `[0, length)`. */
export const wrapIndex = (index: number, length: number): number => {
  assertPositiveInteger(length, 'length');
  return mod(index, length);
};

/** True when `value` has no remainder after division by `divisor`. */
export const isMultipleOf = (value: number, divisor: number): boolean =>
  mod(value, divisor) === 0;

/**
 * Share `total` items across `bucketCount` buckets. The leftover remainder is
 * handed to the earliest buckets, so no two buckets differ by more than one.
 */
export const distributeEvenly = (total: number, bucketCount: number): number[] => {
  assertNonNegativeInteger(total, 'total');
  assertPositiveInteger(bucketCount, 'bucketCount');
  const perBucket = Math.floor(total / bucketCount);
  const leftover = mod(total, bucketCount);
  return Array.from(
    { length: bucketCount },
    (_, index) => perBucket + (index < leftover ? 1 : 0),
  );
};

/** Wrap `value` into the half-open range `[lower, upper)`. */
export const normalise = (value: number, lower: number, upper: number): number => {
  assertFinite(value, 'value');
  assertFinite(lower, 'lower');
  assertFinite(upper, 'upper');
  if (upper <= lower) {
    throw new RangeError('upper must be greater than lower');
  }
  return lower + mod(value - lower, upper - lower);
};

/** Greatest common divisor by Euclid, using `mod` at every step. */
export const gcd = (a: number, b: number): number => {
  if (!Number.isSafeInteger(a) || !Number.isSafeInteger(b)) {
    throw new RangeError('gcd expects integers');
  }
  let larger = Math.abs(a);
  let smaller = Math.abs(b);
  while (smaller !== 0) {
    const next = mod(larger, smaller);
    larger = smaller;
    smaller = next;
  }
  return larger;
};
