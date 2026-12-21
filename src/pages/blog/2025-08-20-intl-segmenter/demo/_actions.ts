import type { DemoAction } from './_state';

type Dispatch = (action: DemoAction) => void;

/** Handlers are a factory too: the component only forwards them as props. */
export const createDemoActions = (dispatch: Dispatch) => ({
  setText: (value: string) => dispatch({ type: 'text', value }),
  setLocale: (value: string) => dispatch({ type: 'locale', value }),
  setProtectAbbreviations: (value: boolean) => dispatch({ type: 'protect-abbreviations', value }),
  reset: () => dispatch({ type: 'reset' }),
});
