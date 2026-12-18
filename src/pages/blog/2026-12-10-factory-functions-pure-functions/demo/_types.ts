import type { BasketState } from '../_basket';

export type TransitionKind = 'pending' | 'confirmed' | 'failed' | 'cleared' | 'other';

export type LogEntry = {
  id: number;
  label: string;
  at: number;
  state: BasketState;
  kind: TransitionKind;
  productId?: string;
};

export type ApiMode = 'instant' | 'slow';
