import { basketScenarios, runScenario } from './_basket.scenarios';
import {
  createBasketAdd,
  createBasketController,
  displayedQuantity,
  emptyBasket,
  type BasketController,
  type Transition,
} from './_basket';

describe('basket scenarios', () => {
  test.each(basketScenarios.map((scenario) => [scenario.name, scenario] as const))(
    '%s',
    (_name, scenario) => {
      const { results } = runScenario(scenario);
      results.forEach((result) => {
        expect(result.actualValue).toBe(result.expected);
      });
    },
  );
});

describe('the controller', () => {
  it('applies named transitions to the latest state', () => {
    const applied: Transition[] = [];
    const controller = createBasketController((transition) => { applied.push(transition); });

    controller.addPending('bananas');
    controller.addConfirmed('bananas', 1);

    const state = applied.reduce((current, transition) => transition(current), emptyBasket());
    expect(displayedQuantity(state, 'bananas')).toBe(1);
  });
});

describe('the orchestration', () => {
  const makeController = (calls: string[]): BasketController => ({
    addPending: (productId) => { calls.push(`pending:${productId}`); },
    addConfirmed: (productId, confirmedQty) => { calls.push(`confirmed:${productId}:${confirmedQty}`); },
    addFailed: (productId) => { calls.push(`failed:${productId}`); },
  });

  it('confirms with the total returned by the server', async () => {
    const calls: string[] = [];
    const api = { addToBasket: async () => 2 };

    await createBasketAdd(makeController(calls), api)('bananas');

    expect(calls).toEqual(['pending:bananas', 'confirmed:bananas:2']);
  });

  it('falls back to a failure when the server rejects', async () => {
    const calls: string[] = [];
    const api = { addToBasket: async (): Promise<number> => { throw new Error('network down'); } };

    await createBasketAdd(makeController(calls), api)('bananas');

    expect(calls).toEqual(['pending:bananas', 'failed:bananas']);
  });
});
