/**
 * Unconfirmed-fact markers (BUILD-PROMPT §0.1): `[CONFIRM: …]` in English and
 * `[PATVIRTINTI: …]` in Lithuanian. They are rendered visibly and listed in
 * docs/CONFIRM.md; none may remain at launch.
 */
export const CONFIRM_PATTERN = /\[(?:CONFIRM|PATVIRTINTI)(?::[^\]]*)?\]/g;

export type ConfirmPart = { type: 'text' | 'marker'; value: string };

/** Splits a string into plain text and marker parts. */
export function splitConfirm(text: string): ConfirmPart[] {
  const parts: ConfirmPart[] = [];
  let last = 0;
  for (const match of text.matchAll(CONFIRM_PATTERN)) {
    const start = match.index ?? 0;
    if (start > last) parts.push({ type: 'text', value: text.slice(last, start) });
    parts.push({ type: 'marker', value: match[0] });
    last = start + match[0].length;
  }
  if (last < text.length) parts.push({ type: 'text', value: text.slice(last) });
  return parts;
}

export function hasConfirm(text: string): boolean {
  return new RegExp(CONFIRM_PATTERN.source).test(text);
}
