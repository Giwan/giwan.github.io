import {
  distributeEvenly,
  gcd,
  isMultipleOf,
  mod,
  normalise,
  remainder,
  wrapIndex,
} from './_modulo';

describe('remainder (JavaScript %)', () => {
  it.each([
    [7, 3, 1],
    [-7, 3, -1],
    [8, 4, 0],
    [-8, 4, 0],
    [0, 3, 0],
    [7, 1, 0],
    [-7, 1, 0],
    [1, 7, 1],
  ])('remainder(%i, %i) is %i', (value, divisor, expected) => {
    expect(remainder(value, divisor)).toBe(expected);
  });
});

describe('mod (mathematical modulo)', () => {
  it.each([
    [7, 3, 1],
    [-7, 3, 2],
    [8, 4, 0],
    [-8, 4, 0],
    [0, 3, 0],
    [-1, 5, 4],
    [11, 5, 1],
    [-11, 5, 4],
    [7, 1, 0],
    [-7, 1, 0],
  ])('mod(%i, %i) is %i', (value, divisor, expected) => {
    expect(mod(value, divisor)).toBe(expected);
  });

  it('always lands in [0, divisor) for negative dividends', () => {
    for (let value = -50; value <= 50; value += 1) {
      for (const divisor of [1, 3, 7, 12]) {
        const result = mod(value, divisor);
        expect(result).toBeGreaterThanOrEqual(0);
        expect(result).toBeLessThan(divisor);
      }
    }
  });
});

describe('wrapIndex', () => {
  it.each([
    [0, 5, 0],
    [4, 5, 4],
    [5, 5, 0],
    [6, 5, 1],
    [13, 5, 3],
    [-1, 5, 4],
    [-5, 5, 0],
    [-6, 5, 4],
    [-13, 5, 2],
  ])('wrapIndex(%i, %i) is %i', (index, length, expected) => {
    expect(wrapIndex(index, length)).toBe(expected);
  });
});

describe('isMultipleOf', () => {
  it.each([
    [12, 4, true],
    [12, 5, false],
    [0, 7, true],
    [-12, 4, true],
    [-12, 5, false],
    [7, 1, true],
    [13, 13, true],
    [1, 7, false],
  ])('isMultipleOf(%i, %i) is %s', (value, divisor, expected) => {
    expect(isMultipleOf(value, divisor)).toBe(expected);
  });
});

describe('distributeEvenly', () => {
  it.each([
    [10, 3, [4, 3, 3]],
    [11, 3, [4, 4, 3]],
    [9, 3, [3, 3, 3]],
    [2, 5, [1, 1, 0, 0, 0]],
    [5, 2, [3, 2]],
    [0, 4, [0, 0, 0, 0]],
    [1, 1, [1]],
  ])('distributeEvenly(%i, %i) is %j', (total, bucketCount, expected) => {
    expect(distributeEvenly(total, bucketCount)).toEqual(expected);
  });

  it('gives the remainder to the earliest buckets and preserves the total', () => {
    for (let total = 0; total <= 20; total += 1) {
      for (let bucketCount = 1; bucketCount <= 6; bucketCount += 1) {
        const buckets = distributeEvenly(total, bucketCount);
        expect(buckets).toHaveLength(bucketCount);
        expect(buckets.reduce((sum, size) => sum + size, 0)).toBe(total);
        expect(Math.max(...buckets) - Math.min(...buckets)).toBeLessThanOrEqual(1);
      }
    }
  });
});

describe('normalise', () => {
  it.each([
    [0, 0, 24, 0],
    [23, 0, 24, 23],
    [24, 0, 24, 0],
    [25, 0, 24, 1],
    [-1, 0, 24, 23],
    [-25, 0, 24, 23],
    [5, 10, 20, 15],
    [30, 10, 20, 10],
    [9, 10, 20, 19],
  ])('normalise(%i, %i, %i) is %i', (value, lower, upper, expected) => {
    expect(normalise(value, lower, upper)).toBe(expected);
  });
});

describe('gcd', () => {
  it.each([
    [12, 8, 4],
    [8, 12, 4],
    [-12, 8, 4],
    [12, -8, 4],
    [0, 5, 5],
    [5, 0, 5],
    [0, 0, 0],
    [7, 3, 1],
    [17, 17, 17],
    [54, 24, 6],
  ])('gcd(%i, %i) is %i', (a, b, expected) => {
    expect(gcd(a, b)).toBe(expected);
  });
});

describe('invalid input', () => {
  it.each([
    ['remainder', () => remainder(7, 0)],
    ['mod', () => mod(-7, 0)],
    ['wrapIndex', () => wrapIndex(7, 0)],
    ['isMultipleOf', () => isMultipleOf(7, -3)],
    ['distributeEvenly', () => distributeEvenly(10, 0)],
    ['normalise', () => normalise(7, 10, 10)],
    ['gcd', () => gcd(7.5, 3)],
  ])('%s rejects impossible divisors with a RangeError', (_name, run) => {
    expect(run).toThrow(RangeError);
  });

  it('rejects non-finite values', () => {
    expect(() => mod(Number.NaN, 3)).toThrow(RangeError);
    expect(() => normalise(Number.POSITIVE_INFINITY, 0, 10)).toThrow(RangeError);
  });
});
