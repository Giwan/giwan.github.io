import type { SentenceSegment } from '../_segment';

export type SentenceRow = {
  id: number;
  text: string;
  index: number;
  length: number;
};

export const toSentenceRows = (segments: SentenceSegment[]): SentenceRow[] =>
  segments.map(({ text, index }, position) => ({
    id: position + 1,
    text,
    index,
    length: text.length,
  }));

export type SegmentationResult = {
  segments: SentenceSegment[];
  error: string | null;
};

/** Turn a thrown RangeError (bad locale) into data the panel can render. */
export const runSegmentation = (
  segment: (text: string) => SentenceSegment[],
  text: string,
): SegmentationResult => {
  try {
    return { segments: segment(text), error: null };
  } catch (error) {
    return { segments: [], error: error instanceof Error ? error.message : 'Segmentation failed.' };
  }
};

export const isEmptyInput = (text: string): boolean => text.trim().length === 0;
