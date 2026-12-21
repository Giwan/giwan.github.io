import {
  countSentences,
  describeSegments,
  isKnownAbbreviation,
  protectAbbreviations,
  restoreAbbreviations,
  segmentBySentence,
  segmentSentences,
  segmentStats,
} from './_segment';

const dialogue = `The afternoon shift at customs was always slow. Then she walked up to his desk.

She set her passport on the counter. The officer looked up from his paperwork.

"Purpose of visit?"

"Studies."

"What kind of studies?"

"Art history." She smiled. "Medieval cathedrals, mostly."`;

describe('segmentSentences', () => {
  test.each([
    ['empty string', '', 0],
    ['whitespace only', '   \n  ', 0],
    ['single sentence', 'Hello world.', 1],
    ['two sentences', 'Hello world. How are you?', 2],
    ['quoted dialogue', '"Art history." She smiled. "Medieval cathedrals, mostly."', 3],
  ] as const)('%s', (_label, text, expected) => {
    expect(segmentSentences(text)).toHaveLength(expected);
    expect(countSentences(text)).toBe(expected);
  });

  it('keeps a quoted sentence whole', () => {
    expect(segmentSentences(dialogue).map(({ text }) => text)).toContain('"Art history."');
  });

  it('reports the original offset of each segment', () => {
    expect(segmentSentences('One. Two.')[1].index).toBe(5);
  });
});

describe('abbreviations', () => {
  test.each([
    ['Dr. Smith arrived. He smiled.', 'dr'],
    ['Contact e.g. the office. Thanks.', 'e.g'],
    ['The U.S. team won. We cheered.', 'u.s'],
  ] as const)('protects %s', (text, word) => {
    expect(isKnownAbbreviation(word)).toBe(true);
    const protectedText = protectAbbreviations(text);
    expect(protectedText).not.toBe(text);
    expect(restoreAbbreviations(protectedText)).toBe(text);
  });

  it('leaves ordinary words alone', () => {
    expect(isKnownAbbreviation('Smiled')).toBe(false);
    expect(protectAbbreviations('She smiled.')).toBe('She smiled.');
  });

  it('does not split a protected abbreviation into its own sentence', () => {
    const text = 'Dr. Smith arrived. He smiled.';
    expect(segmentSentences(text, 'en', { protectAbbreviations: true }).map(({ text: value }) => value))
      .toEqual(['Dr. Smith arrived.', 'He smiled.']);
  });
});

describe('locale variation', () => {
  test.each([
    ['en', 'Hello. How are you?', 2],
    ['ja', 'こんにちは。さようなら。', 2],
  ] as const)('%s splits its own script', (locale, text, expected) => {
    expect(countSentences(text, locale)).toBe(expected);
    expect(segmentBySentence(locale)(text)).toHaveLength(expected);
  });
});

describe('segmentStats', () => {
  it('derives counts and lengths from segments', () => {
    expect(segmentStats('One. Three words here.', 'en')).toEqual({
      count: 2,
      characters: 21,
      averageLength: 10.5,
      longest: 'Three words here.',
      shortest: 'One.',
    });
  });

  it('handles an empty segment list', () => {
    expect(describeSegments([])).toEqual({
      count: 0,
      characters: 0,
      averageLength: 0,
      longest: '',
      shortest: '',
    });
  });
});
