import { explainMod, deriveView, helperRows, validateInputs, wrapRows } from './_visualData';

describe('validateInputs', () => {
  it.each([
    [7, false, 3, { ok: true, dividend: 7, divisor: 3 }],
    [7, true, 3, { ok: true, dividend: -7, divisor: 3 }],
    [0, true, 3, { ok: true, dividend: 0, divisor: 3 }],
    [12, false, 12, { ok: true, dividend: 12, divisor: 12 }],
  ])('accepts magnitude %i, negative %s, divisor %i', (magnitude, negative, divisor, expected) => {
    expect(validateInputs(magnitude, negative, divisor)).toEqual(expected);
  });

  it.each([
    [-1, false, 3],
    [1.5, false, 3],
    [7, false, 0],
    [7, false, 13],
    [7, false, 2.5],
    [Number.NaN, false, 3],
  ])('rejects invalid magnitude or divisor (%s, %s)', (magnitude, negative, divisor) => {
    const result = validateInputs(magnitude, negative, divisor);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.message).toMatch(/whole number/);
  });
});

describe('explainMod', () => {
  it('shows two steps when the remainder is already in range', () => {
    const steps = explainMod(7, 3);
    expect(steps).toEqual([
      { title: 'Divide and keep the remainder', expression: '7 % 3', result: 1 },
      { title: 'Already in range', expression: '0 <= 1 < 3', result: 1 },
    ]);
  });

  it('adds the divisor and takes the remainder again for a negative dividend', () => {
    const steps = explainMod(-7, 3);
    expect(steps.map((step) => step.result)).toEqual([-1, 2, 2]);
    expect(steps[2].expression).toBe('(-1 + 3) % 3');
  });

  it('does not add a divisor when a negative dividend divides evenly', () => {
    expect(explainMod(-8, 4)).toHaveLength(2);
    expect(explainMod(-8, 4)[0].result).toBe(0);
  });
});

describe('wrapRows', () => {
  it('marks exactly one modulo slot and the matching positive remainder', () => {
    const rows = wrapRows(7, 3);
    expect(rows).toHaveLength(3);
    expect(rows.filter((row) => row.isResult).map((row) => row.slot)).toEqual([1]);
    expect(rows.filter((row) => row.isRemainder).map((row) => row.slot)).toEqual([1]);
  });

  it('leaves no remainder slot for a negative remainder', () => {
    const rows = wrapRows(-7, 3);
    expect(rows.filter((row) => row.isResult).map((row) => row.slot)).toEqual([2]);
    expect(rows.some((row) => row.isRemainder)).toBe(false);
  });

  it('marks slot zero when a negative dividend divides evenly', () => {
    const rows = wrapRows(-8, 4);
    expect(rows.filter((row) => row.isResult).map((row) => row.slot)).toEqual([0]);
    expect(rows.filter((row) => row.isRemainder).map((row) => row.slot)).toEqual([0]);
  });
});

describe('helperRows', () => {
  it('derives each helper from the same inputs', () => {
    expect(helperRows(7, 3)).toEqual([
      { label: 'wrapIndex', expression: 'wrapIndex(7, 3)', value: '1' },
      { label: 'isMultipleOf', expression: 'isMultipleOf(7, 3)', value: 'false' },
      { label: 'gcd', expression: 'gcd(7, 3)', value: '1' },
      { label: 'normalise', expression: 'normalise(7, 0, 3)', value: '1' },
    ]);
  });

  it('reports multiples and the full divisor as the gcd', () => {
    const rows = helperRows(12, 4);
    expect(rows.find((row) => row.label === 'isMultipleOf')?.value).toBe('true');
    expect(rows.find((row) => row.label === 'gcd')?.value).toBe('4');
  });
});

describe('deriveView', () => {
  it('keeps steps, slots, and helpers consistent with the result', () => {
    const view = deriveView(-7, 3);
    expect(view.result).toBe(2);
    expect(view.rawRemainder).toBe(-1);
    expect(view.steps[view.steps.length - 1].result).toBe(view.result);
    expect(view.rows.find((row) => row.isResult)?.slot).toBe(view.result);
    expect(view.helpers).toHaveLength(4);
  });
});
