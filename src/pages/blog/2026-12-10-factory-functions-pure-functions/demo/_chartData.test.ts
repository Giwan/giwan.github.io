import { addOptimistic, confirmAdd, emptyBasket } from '../_basket';
import { basketRows, basketRowsMax } from './_chartData';

describe('basketRows', () => {
  it('derives confirmed, pending, and displayed from the basket', () => {
    const state = confirmAdd(
      addOptimistic(addOptimistic(emptyBasket(), 'bananas'), 'bananas'),
      'bananas',
      1,
    );

    expect(basketRows(state, ['bananas', 'milk'])).toEqual([
      { productId: 'bananas', confirmed: 1, pending: 1, displayed: 2 },
      { productId: 'milk', confirmed: 0, pending: 0, displayed: 0 },
    ]);
  });

  it('scales to at least one unit so empty baskets do not divide by zero', () => {
    expect(basketRowsMax(basketRows(emptyBasket(), ['bananas']))).toBe(1);
  });
});
