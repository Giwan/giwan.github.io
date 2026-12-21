export type LocaleOption = {
  code: string;
  label: string;
  sample: string;
};

export const LOCALES: readonly LocaleOption[] = [
  {
    code: 'en',
    label: 'English',
    sample: '"Art history." She smiled. "Medieval cathedrals, mostly."',
  },
  {
    code: 'ja',
    label: 'Japanese',
    sample: '彼は言った。「ありがとう。」そして笑った。',
  },
  {
    code: 'pt',
    label: 'Portuguese',
    sample: 'Ela chegou. "Qual é o motivo?" Ele sorriu.',
  },
];

const DEFAULT_SAMPLE = LOCALES[0]?.sample ?? '';

export type DemoState = {
  text: string;
  locale: string;
  protectAbbreviations: boolean;
};

export type DemoAction =
  | { type: 'text'; value: string }
  | { type: 'locale'; value: string }
  | { type: 'protect-abbreviations'; value: boolean }
  | { type: 'reset' };

export const initialState = (): DemoState => ({
  text: DEFAULT_SAMPLE,
  locale: 'en',
  protectAbbreviations: true,
});

export const demoReducer = (state: DemoState, action: DemoAction): DemoState => {
  switch (action.type) {
    case 'text':
      return { ...state, text: action.value };
    case 'locale':
      return {
        ...state,
        locale: action.value,
        text: LOCALES.find(({ code }) => code === action.value)?.sample ?? state.text,
      };
    case 'protect-abbreviations':
      return { ...state, protectAbbreviations: action.value };
    case 'reset':
      return initialState();
  }
};
