export type Money = number;
export type User = { isPremium: boolean };
export type CartItem = { category: string };
export type Cart = { total: Money; items: CartItem[] };
export type DiscountState = { user: User; cart: Cart };
export type Transition = (state: DiscountState) => DiscountState;

export const ELECTRONICS = 'electronics';
export const PREMIUM_RATE = 0.15;
export const STANDARD_RATE = 0.10;
export const DISCOUNT_THRESHOLD = 100;

export const isElectronicsCategory = (category: string): boolean =>
  category === ELECTRONICS;

export const isElectronicSpecial = (cart: Cart): boolean =>
  cart.items.some((item) => isElectronicsCategory(item.category));

export const isEligibleForDiscount = (user: User, cart: Cart): boolean =>
  user.isPremium && cart.total > DISCOUNT_THRESHOLD;

export const applyPremiumRate = (total: Money): Money => total * PREMIUM_RATE;
export const applyStandardRate = (total: Money): Money => total * STANDARD_RATE;

export const getRate = (hasSpecialItems: boolean): ((total: Money) => Money) =>
  hasSpecialItems ? applyPremiumRate : applyStandardRate;

export const calculateDiscount = (user: User, cart: Cart): Money => {
  if (!isEligibleForDiscount(user, cart)) return 0;
  return getRate(isElectronicSpecial(cart))(cart.total);
};

// The article's original name for the same story.
export const calculateReward = calculateDiscount;

export const discountOf = (state: DiscountState): Money =>
  calculateDiscount(state.user, state.cart);

export const initialDiscountState = (): DiscountState => ({
  user: { isPremium: false },
  cart: { total: 0, items: [] },
});

export const setPremium = (isPremium: boolean): Transition => (state) => ({
  ...state,
  user: { ...state.user, isPremium },
});

export const setCartTotal = (total: Money): Transition => (state) => ({
  ...state,
  cart: { ...state.cart, total },
});

export const setCategories = (categories: string[]): Transition => (state) => ({
  ...state,
  cart: { ...state.cart, items: categories.map((category) => ({ category })) },
});

export const resetDiscount: Transition = () => initialDiscountState();

export type DiscountKind = 'premium' | 'standard' | 'none';

export type DiscountDescription = {
  label: string;
  kind: DiscountKind;
  discount: Money;
};

// A pure description of what changed, derived from before and after.
export const describeTransition = (
  before: DiscountState,
  after: DiscountState,
): DiscountDescription => {
  const discount = discountOf(after);
  const kind: DiscountKind = !isEligibleForDiscount(after.user, after.cart)
    ? 'none'
    : isElectronicSpecial(after.cart)
      ? 'premium'
      : 'standard';
  return {
    label: `$${discountOf(before).toFixed(2)} → $${discount.toFixed(2)} · ${kind}`,
    kind,
    discount,
  };
};

// One job: apply transitions. No async, no state holding.
export const createDiscountController = (apply: (transition: Transition) => void) => ({
  setPremium: (isPremium: boolean) => apply(setPremium(isPremium)),
  setCartTotal: (total: Money) => apply(setCartTotal(total)),
  setCategories: (categories: string[]) => apply(setCategories(categories)),
  reset: () => apply(resetDiscount),
});

export type DiscountController = ReturnType<typeof createDiscountController>;

export type DiscountAuditEntry = DiscountDescription & { id: number; at: number };

// Logging is a side effect: an injected sink and clock, never called from a reducer.
export const createDiscountAudit = ({
  append,
  now = () => Date.now(),
}: {
  append: (entry: Omit<DiscountAuditEntry, 'id'>) => void;
  now?: () => number;
}) => ({
  record: (before: DiscountState, after: DiscountState): void => {
    append({ ...describeTransition(before, after), at: now() });
  },
});
