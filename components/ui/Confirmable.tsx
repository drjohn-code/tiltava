import { Fragment } from 'react';
import { splitConfirm } from '@/lib/confirm';

/** Renders a string, highlighting any [CONFIRM: …] / [PATVIRTINTI: …] markers. */
export function Confirmable({ text }: { text: string }) {
  return (
    <>
      {splitConfirm(text).map((part, i) =>
        part.type === 'marker' ? (
          <mark key={i} className="confirm-marker">
            {part.value}
          </mark>
        ) : (
          <Fragment key={i}>{part.value}</Fragment>
        ),
      )}
    </>
  );
}
