/**
 * Pure sentence segmentation built on Intl.Segmenter.
 * No React imports: the demo, the tests, and the downloads all use this module.
 */

export const DEFAULT_LOCALE = 'en';

export type SentenceSegment = {
  text: string;
  index: number;
};

export type SegmentOptions = {
  /** Replace the final period of a known abbreviation before segmenting. */
  protectAbbreviations?: boolean;
};

export type SegmentStats = {
  count: number;
  characters: number;
  averageLength: number;
  longest: string;
  shortest: string;
};

/**
 * The article's factory: configure a locale once, then reuse the returned
 * function for as many texts as you like. `granularity` is the real option.
 */
export const segmentBySentence = (locale: string = DEFAULT_LOCALE, options: SegmentOptions = {}) =>
  (text: string): SentenceSegment[] => {
    if (!text.trim()) return [];

    const source = options.protectAbbreviations ? protectAbbreviations(text) : text;
    const segmenter = new Intl.Segmenter(locale, { granularity: 'sentence' });

    return [...segmenter.segment(source)]
      .map(({ segment, index }) => ({ text: restoreAbbreviations(segment.trim()), index }))
      .filter(({ text: value }) => value.length > 0);
  };

export const segmentSentences = (
  text: string,
  locale: string = DEFAULT_LOCALE,
  options: SegmentOptions = {},
): SentenceSegment[] => segmentBySentence(locale, options)(text);

export const countSentences = (
  text: string,
  locale: string = DEFAULT_LOCALE,
  options: SegmentOptions = {},
): number => segmentSentences(text, locale, options).length;

/** Derive display statistics from already-computed segments (pure). */
export const describeSegments = (segments: SentenceSegment[]): SegmentStats => {
  const count = segments.length;
  const total = segments.reduce((sum, { text }) => sum + text.length, 0);
  const empty = { text: '', index: 0 };
  const longest = segments.reduce((best, segment) => (segment.text.length > best.text.length ? segment : best), empty);
  const shortest = segments.reduce((best, segment) => (segment.text.length < best.text.length ? segment : best), segments.length === 0 ? empty : segments[0]);

  return {
    count,
    characters: total,
    averageLength: count === 0 ? 0 : Math.round((total / count) * 10) / 10,
    longest: longest.text,
    shortest: shortest.text,
  };
};

export const segmentStats = (
  text: string,
  locale: string = DEFAULT_LOCALE,
  options: SegmentOptions = {},
): SegmentStats => describeSegments(segmentSentences(text, locale, options));

/** Known limitation of any rule-based splitter: a period inside an abbreviation. */
export const KNOWN_ABBREVIATIONS: readonly string[] = [
  'mr', 'mrs', 'ms', 'dr', 'prof', 'sr', 'jr', 'st',
  'eg', 'ie', 'etc', 'vs', 'us', 'uk', 'fig', 'no',
];

const ABBREVIATION_SENTINEL = '\u0000';

const normalizeWord = (word: string): string => word.replace(/[."']/g, '').toLowerCase();

export const isKnownAbbreviation = (word: string): boolean =>
  KNOWN_ABBREVIATIONS.includes(normalizeWord(word));

/** Swap the trailing period of a known abbreviation for a sentinel before segmenting. */
export const protectAbbreviations = (text: string): string =>
  text.replace(/\b([A-Za-z][A-Za-z.]*)\./g, (match, word: string) =>
    isKnownAbbreviation(word) ? `${word}${ABBREVIATION_SENTINEL}` : match,
  );

export const restoreAbbreviations = (text: string): string =>
  text.split(ABBREVIATION_SENTINEL).join('.');
