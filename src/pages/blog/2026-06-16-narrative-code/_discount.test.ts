import {
  calculateDiscount,
  createDiscountAudit,
  createDiscountController,
  describeTransition,
  discountOf,
  initialDiscountState,
  isEligibleForDiscount,
  isElectronicSpecial,
  resetDiscount,
  setCategories,
  setPremium,
  type Cart,
  type DiscountState,
} from './_discount';

const cart = (total: number, categories: string[] = []): Cart => ({
  total,
  items: categories.map((category) => ({ category })),
});

const state = (isPremium: boolean, total: number, categories: string[] = []): DiscountState => ({
  user: { isPremium },
  cart: cart(total, categories),
});

describe('the discount story', () => {
  it.each([
    [false, 200, [], false],
    [true, 100, [], false],
    [true, 101, [], true],
    [true, 200, [], true],
  ])('eligibility for premium=%s total=%s', (premium, total, categories, expected) => {
    expect(isEligibleForDiscount({ isPremium: premium as boolean }, cart(total as number, categories as string[]))).toBe(expected);
  });

  it('recognises an electronics cart', () => {
    expect(isElectronicSpecial(cart(200, ['electronics']))).toBe(true);
    expect(isElectronicSpecial(cart(200, ['books', 'electronics']))).toBe(true);
    expect(isElectronicSpecial(cart(200, ['books']))).toBe(false);
  });

  it.each([
    ['non-premium', state(false, 200), 0],
    ['at the threshold', state(true, 100), 0],
    ['standard rate', state(true, 200, ['books']), 20],
    ['premium rate', state(true, 200, ['electronics']), 30],
  ])('calculates the %s case', (_name, input, expected) => {
    expect(calculateDiscount(input.user, input.cart)).toBe(expected);
    expect(discountOf(input)).toBe(expected);
  });

  it('describes a transition from before and after', () => {
    const before = state(false, 200, ['electronics']);
    const after = setPremium(true)(before);

    expect(describeTransition(before, after)).toEqual({
      label: '$0.00 → $30.00 · premium',
      kind: 'premium',
      discount: 30,
    });
  });

  it('applies named transitions through the controller log', () => {
    const applied: string[] = [];
    const controller = createDiscountController((transition) => {
      applied.push(transition(initialDiscountState()).user.isPremium ? 'premium' : 'other');
    });

    controller.setPremium(true);
    controller.setCartTotal(150);
    controller.reset();

    expect(applied).toEqual(['premium', 'other', 'other']);
  });

  it('records an audit entry with an injected clock and sink', () => {
    const entries: Array<Record<string, unknown>> = [];
    const audit = createDiscountAudit({
      append: (entry) => entries.push(entry),
      now: () => 42,
    });

    audit.record(initialDiscountState(), state(true, 200, ['electronics']));

    expect(entries).toHaveLength(1);
    expect(entries[0]).toMatchObject({ kind: 'premium', discount: 30, at: 42 });
  });

  it('keeps the original cart untouched when categories change', () => {
    const before = state(true, 200);
    const after = setCategories(['electronics'])(before);

    expect(before.cart.items).toEqual([]);
    expect(after.cart.items).toEqual([{ category: 'electronics' }]);
    expect(resetDiscount(after)).toEqual(initialDiscountState());
  });
});
