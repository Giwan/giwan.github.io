import type { Strategy } from '../_validate';

export type DemoState = {
  urls: string[];
  strategy: Strategy;
};

export type DemoAction =
  | { type: 'set-strategy'; strategy: Strategy }
  | { type: 'set-url'; index: number; value: string }
  | { type: 'add-url' }
  | { type: 'remove-url'; index: number }
  | { type: 'reset' };

const DEFAULT_URLS: string[] = [
  'https://mytoori.com',
  'https://bbc.co.uk',
  'http://insecure.example.com',
  'https://news.ycombinator.com/',
];

export const initialDemoState = (): DemoState => ({
  urls: [...DEFAULT_URLS],
  strategy: 'recursive',
});

export const demoReducer = (state: DemoState, action: DemoAction): DemoState => {
  switch (action.type) {
    case 'set-strategy':
      return { ...state, strategy: action.strategy };
    case 'set-url':
      return {
        ...state,
        urls: state.urls.map((url, index) => (index === action.index ? action.value : url)),
      };
    case 'add-url':
      return { ...state, urls: [...state.urls, ''] };
    case 'remove-url':
      return { ...state, urls: state.urls.filter((_, index) => index !== action.index) };
    case 'reset':
      return initialDemoState();
  }
};
