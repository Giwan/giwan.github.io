import { initialDiscountState, setCartTotal, setCategories, setPremium } from '../_discount';
import { selectDiscountView } from './_discountView';

describe('discount view', () => {
  it('shows the non-discounted starting state', () => {
    const view = selectDiscountView(initialDiscountState());

    expect(view.discount).toBe('$0.00');
    expect(view.rows).toEqual([
      { label: 'Premium member', value: 'no' },
      { label: 'Cart total', value: '$0.00' },
      { label: 'Categories', value: 'none' },
      { label: 'Discount', value: '$0.00' },
    ]);
  });

  it('derives the standard rate for a premium cart without electronics', () => {
    const state = setCartTotal(200)(setPremium(true)(initialDiscountState()));
    const view = selectDiscountView(state);

    expect(view.discount).toBe('$20.00');
    expect(view.rows[3]).toEqual({ label: 'Discount', value: '$20.00' });
  });

  it('derives the premium rate and lists categories', () => {
    const state = setCategories(['electronics', 'books'])(
      setCartTotal(200)(setPremium(true)(initialDiscountState())),
    );
    const view = selectDiscountView(state);

    expect(view.discount).toBe('$30.00');
    expect(view.rows[2]).toEqual({ label: 'Categories', value: 'electronics, books' });
  });
});
