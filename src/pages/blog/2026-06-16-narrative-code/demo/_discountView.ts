import { discountOf, type DiscountState } from '../_discount';

export type DiscountRow = { label: string; value: string };
export type DiscountView = { rows: DiscountRow[]; discount: string };

/** One pure selector: the table, the headline, and the log all agree. */
export const selectDiscountView = (state: DiscountState): DiscountView => {
  const amount = discountOf(state);
  const categories = state.cart.items.map((item) => item.category);

  return {
    discount: `$${amount.toFixed(2)}`,
    rows: [
      { label: 'Premium member', value: state.user.isPremium ? 'yes' : 'no' },
      { label: 'Cart total', value: `$${state.cart.total.toFixed(2)}` },
      { label: 'Categories', value: categories.length ? categories.join(', ') : 'none' },
      { label: 'Discount', value: `$${amount.toFixed(2)}` },
    ],
  };
};
