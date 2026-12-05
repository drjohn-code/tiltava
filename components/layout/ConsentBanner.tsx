'use client';

import { useEffect, useId, useRef, useState, useSyncExternalStore } from 'react';
import { consentStore, parseConsent, type ConsentChoice } from '@/lib/consent';

export interface ConsentStrings {
  title: string;
  text: string;
  accept: string;
  reject: string;
  settings: string;
  save: string;
  policy: string;
  alwaysOn: string;
  necessary: string;
  necessaryText: string;
  analytics: string;
  analyticsText: string;
  marketing: string;
  marketingText: string;
}

/**
 * Consent banner. Rendered only on the client (so its text never reaches
 * crawlers or the no-JS page) and only while no choice is stored. Footer links
 * marked `data-consent-open` reopen it in settings mode.
 */
export function ConsentBanner({
  strings,
  policyHref,
}: {
  strings: ConsentStrings;
  policyHref: string;
}) {
  const raw = useSyncExternalStore(
    consentStore.subscribe,
    consentStore.getSnapshot,
    consentStore.getServerSnapshot,
  );
  const stored = raw === null ? null : parseConsent(raw);
  const [reopened, setReopened] = useState(false);
  const [settings, setSettings] = useState(false);
  const [draft, setDraft] = useState<ConsentChoice | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const titleId = useId();

  useEffect(() => {
    function onClick(event: MouseEvent) {
      const target =
        event.target instanceof Element ? event.target.closest('[data-consent-open]') : null;
      if (!target) return;
      event.preventDefault();
      setDraft(null);
      setReopened(true);
      setSettings(true);
    }
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  useEffect(() => {
    if (settings) panelRef.current?.focus();
  }, [settings]);

  const visible = raw !== null && (reopened || !stored);
  if (!visible) return null;

  const choice: ConsentChoice = draft ?? {
    analytics: stored?.analytics ?? false,
    marketing: stored?.marketing ?? false,
  };

  function save(next: ConsentChoice) {
    consentStore.write(next);
    setReopened(false);
    setSettings(false);
    setDraft(null);
  }

  const btn =
    'inline-flex min-h-11 items-center justify-center rounded-tag px-4 text-[0.95rem] font-semibold';

  return (
    <div
      role="region"
      aria-labelledby={titleId}
      className="fixed inset-x-0 bottom-0 z-[60] p-3 sm:p-4"
    >
      <div
        ref={panelRef}
        tabIndex={-1}
        className="mx-auto max-w-3xl rounded-card border border-lime-2 bg-lime p-4 text-steel shadow-iso outline-none sm:p-5"
      >
        <p id={titleId} className="mono-label text-graphite">
          {strings.title}
        </p>
        <p className="mt-2 text-small">
          {strings.text}{' '}
          <a
            href={policyHref}
            className="underline decoration-amber decoration-2 underline-offset-2"
          >
            {strings.policy}
          </a>
        </p>

        {settings && (
          <fieldset className="mt-4 grid gap-3 border-t border-lime-2 pt-4">
            <legend className="sr-only">{strings.settings}</legend>
            <ConsentRow
              label={strings.necessary}
              text={strings.necessaryText}
              checked
              disabled
              note={strings.alwaysOn}
            />
            <ConsentRow
              label={strings.analytics}
              text={strings.analyticsText}
              checked={choice.analytics}
              onChange={(v) => setDraft({ ...choice, analytics: v })}
            />
            <ConsentRow
              label={strings.marketing}
              text={strings.marketingText}
              checked={choice.marketing}
              onChange={(v) => setDraft({ ...choice, marketing: v })}
            />
          </fieldset>
        )}

        <div className="mt-4 flex flex-wrap gap-2">
          {/* Accept and Reject are equally prominent (EU guidance). */}
          <button
            type="button"
            className={`${btn} bg-steel text-lime`}
            onClick={() => save({ analytics: true, marketing: true })}
          >
            {strings.accept}
          </button>
          <button
            type="button"
            className={`${btn} bg-steel text-lime`}
            onClick={() => save({ analytics: false, marketing: false })}
          >
            {strings.reject}
          </button>
          {settings ? (
            <button
              type="button"
              className={`${btn} border-2 border-steel`}
              onClick={() => save(choice)}
            >
              {strings.save}
            </button>
          ) : (
            <button
              type="button"
              className={`${btn} border-2 border-steel`}
              onClick={() => setSettings(true)}
            >
              {strings.settings}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function ConsentRow({
  label,
  text,
  checked,
  disabled,
  note,
  onChange,
}: {
  label: string;
  text: string;
  checked: boolean;
  disabled?: boolean;
  note?: string;
  onChange?: (value: boolean) => void;
}) {
  const id = useId();
  return (
    <div className="flex items-start gap-3">
      <input
        id={id}
        type="checkbox"
        className="mt-1 size-5 shrink-0 accent-steel"
        checked={checked}
        disabled={disabled}
        aria-describedby={`${id}-text`}
        onChange={(e) => onChange?.(e.target.checked)}
      />
      <div>
        <label htmlFor={id} className="font-semibold">
          {label}
          {note && <span className="ml-2 mono-label text-graphite">{note}</span>}
        </label>
        <p id={`${id}-text`} className="text-small text-graphite">
          {text}
        </p>
      </div>
    </div>
  );
}
