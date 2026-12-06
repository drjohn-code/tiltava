import { describe, expect, it } from 'vitest';
import en from '@/messages/en.json';
import lt from '@/messages/lt.json';

function keys(obj: unknown, prefix = ''): string[] {
  if (typeof obj !== 'object' || obj === null || Array.isArray(obj)) return [prefix];
  return Object.entries(obj).flatMap(([k, v]) => keys(v, prefix ? `${prefix}.${k}` : k));
}

/** Each file holds only its own language suggestion (BUILD-PROMPT §8.1). */
const OWN_LANGUAGE_ONLY = new Set(['lang.suggestToEn', 'lang.suggestToLt']);

describe('UI messages', () => {
  it('have the same keys in both languages', () => {
    const a = keys(en)
      .filter((k) => !OWN_LANGUAGE_ONLY.has(k))
      .sort();
    const b = keys(lt)
      .filter((k) => !OWN_LANGUAGE_ONLY.has(k))
      .sort();
    expect(b).toEqual(a);
  });
});
