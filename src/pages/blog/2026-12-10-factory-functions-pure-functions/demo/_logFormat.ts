export const earliestAt = (entries: { at: number }[]): number =>
  entries.length > 0 ? entries[entries.length - 1].at : 0;

export const elapsedLabel = (at: number, firstAt: number): string => `+${at - firstAt}ms`;
