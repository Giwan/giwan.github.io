import { displayedQuantity, type BasketState } from '../_basket';

export type BasketRow = {
  productId: string;
  confirmed: number;
  pending: number;
  displayed: number;
};

export const basketRows = (state: BasketState, products: string[]): BasketRow[] =>
  products.map((productId) => ({
    productId,
    confirmed: state.confirmed[productId] ?? 0,
    pending: state.pending[productId] ?? 0,
    displayed: displayedQuantity(state, productId),
  }));

export const basketRowsMax = (rows: BasketRow[]): number =>
  Math.max(1, ...rows.map((row) => row.displayed));
