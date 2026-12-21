/**
 * Canonical URL-validation logic shared by the article, the demo, the tests
 * and the download endpoint. No React imports, no I/O, no timers: both the
 * recursive walk and its loop equivalent are pure functions of the input.
 *
 * The network read from the article is replaced by `checkUrl`, a deterministic
 * pure check. The point of the comparison is the control flow, not the fetch.
 */

export type Strategy = 'recursive' | 'loop';

export type UrlCheck = {
  url: string;
  ok: boolean;
  reason: 'empty' | 'malformed' | 'insecure' | 'secure';
};

export type TraceEntry = {
  index: number;
  url: string;
  ok: boolean;
  reason: UrlCheck['reason'];
  /** Structured event kind — never parse a human-readable label to find a stop. */
  action: 'accept' | 'stop';
};

export type ValidationResult = {
  visited: number;
  accepted: number;
  stoppedAt: number | null;
  passed: boolean;
  trace: TraceEntry[];
};

const parse = (value: string): URL | null => {
  try {
    return new URL(value);
  } catch {
    return null;
  }
};

export const checkUrl = (raw: string): UrlCheck => {
  const url = raw.trim();
  if (url.length === 0) return { url, ok: false, reason: 'empty' };

  const parsed = parse(url);
  if (parsed === null) return { url, ok: false, reason: 'malformed' };
  if (parsed.protocol !== 'https:') return { url, ok: false, reason: 'insecure' };

  return { url, ok: true, reason: 'secure' };
};

export const summarize = (trace: TraceEntry[]): ValidationResult => {
  const stop = trace.find((entry) => entry.action === 'stop');
  return {
    visited: trace.length,
    accepted: trace.filter((entry) => entry.action === 'accept').length,
    stoppedAt: stop ? stop.index : null,
    passed: stop === undefined,
    trace,
  };
};

/** Recursive walk: continue only after the current URL has been checked. */
export const validateRecursive = (urls: string[]): ValidationResult => {
  const trace: TraceEntry[] = [];

  const step = (index: number): void => {
    if (index >= urls.length) return;

    const check = checkUrl(urls[index]);
    if (!check.ok) {
      trace.push({ index, url: check.url, ok: false, reason: check.reason, action: 'stop' });
      return;
    }

    trace.push({ index, url: check.url, ok: true, reason: check.reason, action: 'accept' });
    step(index + 1);
  };

  step(0);
  return summarize(trace);
};

/** Iterative equivalent: same order, same short-circuit, same result. */
export const validateLoop = (urls: string[]): ValidationResult => {
  const trace: TraceEntry[] = [];

  for (let index = 0; index < urls.length; index += 1) {
    const check = checkUrl(urls[index]);
    if (!check.ok) {
      trace.push({ index, url: check.url, ok: false, reason: check.reason, action: 'stop' });
      break;
    }
    trace.push({ index, url: check.url, ok: true, reason: check.reason, action: 'accept' });
  }

  return summarize(trace);
};

export const validate = (urls: string[], strategy: Strategy): ValidationResult =>
  strategy === 'recursive' ? validateRecursive(urls) : validateLoop(urls);

export const resultsEqual = (a: ValidationResult, b: ValidationResult): boolean =>
  JSON.stringify(a) === JSON.stringify(b);
