export type BasketState = {
  confirmed: Record<string, number>;
  pending: Record<string, number>;
  error: string | null;
};

export const ERROR_MESSAGE = 'Could not add this product. Please try again.';
export const MAX_QTY = 99;

export const emptyBasket = (): BasketState => ({ confirmed: {}, pending: {}, error: null });

export const displayedQuantity = (state: BasketState, productId: string): number =>
  (state.confirmed[productId] ?? 0) + (state.pending[productId] ?? 0);

export const totalItems = (state: BasketState): number =>
  Object.keys({ ...state.confirmed, ...state.pending })
    .reduce((total, id) => total + displayedQuantity(state, id), 0);

export const canAdd = (state: BasketState, productId: string): boolean =>
  displayedQuantity(state, productId) < MAX_QTY;

export const pendingIds = (state: BasketState): string[] => Object.keys(state.pending);

export const addOptimistic = (state: BasketState, productId: string): BasketState => ({
  ...state,
  error: null,
  pending: { ...state.pending, [productId]: (state.pending[productId] ?? 0) + 1 },
});

export const releasePending = (pending: Record<string, number>, productId: string): Record<string, number> => {
  const next = { ...pending };
  const remaining = (next[productId] ?? 0) - 1;
  if (remaining <= 0) delete next[productId];
  else next[productId] = remaining;
  return next;
};

export const confirmAdd = (state: BasketState, productId: string, confirmedQty: number): BasketState => ({
  ...state,
  confirmed: { ...state.confirmed, [productId]: confirmedQty },
  pending: releasePending(state.pending, productId),
});

export const failAdd = (state: BasketState, productId: string): BasketState => ({
  ...state,
  error: ERROR_MESSAGE,
  pending: releasePending(state.pending, productId),
});

export type Transition = (state: BasketState) => BasketState;

export const createBasketController = (apply: (transition: Transition) => void) => ({
  addPending: (productId: string) => apply((state) => addOptimistic(state, productId)),
  addConfirmed: (productId: string, confirmedQty: number) =>
    apply((state) => confirmAdd(state, productId, confirmedQty)),
  addFailed: (productId: string) => apply((state) => failAdd(state, productId)),
});

export type BasketController = ReturnType<typeof createBasketController>;
export type BasketApi = { addToBasket(productId: string): Promise<number> };

export const createBasketAdd = (controller: BasketController, api: BasketApi) =>
  async (productId: string): Promise<void> => {
    controller.addPending(productId);

    try {
      const confirmedQty = await api.addToBasket(productId);
      controller.addConfirmed(productId, confirmedQty);
    } catch {
      controller.addFailed(productId);
    }
  };
