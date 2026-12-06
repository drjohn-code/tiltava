'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';

export interface QuoteFormStrings {
  heading: string;
  type: string;
  country: string;
  city: string;
  name: string;
  email: string;
  phone: string;
  phoneHint: string;
  message: string;
  messageHint: string;
  consentBefore: string;
  privacyLink: string;
  submit: string;
  sending: string;
  select: string;
  required: string;
  errRequired: string;
  errEmail: string;
  errConsent: string;
  errSummary: string;
  success: string;
  failed: string;
  countryCA: string;
  countryLT: string;
}

type Field = 'type' | 'country' | 'city' | 'name' | 'email' | 'message' | 'consent';
type Status = 'idle' | 'sending' | 'sent' | 'failed';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const FIELDS: Field[] = ['type', 'country', 'city', 'name', 'email', 'message', 'consent'];

/**
 * Quote request form (§8.13). A plain HTML form that posts to /api/lead and
 * works without JavaScript; with JavaScript it validates inline, shows an
 * error summary, keeps the project type chosen on the home page (?type=) and
 * submits without leaving the page.
 */
export function QuoteForm({
  locale,
  strings: s,
  types,
  privacyHref,
}: {
  locale: 'lt' | 'en';
  strings: QuoteFormStrings;
  types: { value: string; label: string }[];
  privacyHref: string;
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const summaryRef = useRef<HTMLDivElement>(null);
  const statusRef = useRef<HTMLDivElement>(null);
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [status, setStatus] = useState<Status>('idle');

  // Keep the project type picked in the home page's handover section.
  useEffect(() => {
    const type = new URLSearchParams(window.location.search).get('type');
    const select = formRef.current?.elements.namedItem('type');
    if (type && select instanceof HTMLSelectElement && types.some((t) => t.value === type)) {
      select.value = type;
    }
  }, [types]);

  function validate(form: HTMLFormElement) {
    const data = new FormData(form);
    const next: Partial<Record<Field, string>> = {};
    for (const f of FIELDS) {
      const v = String(data.get(f) ?? '').trim();
      if (f === 'consent') {
        if (!data.get('consent')) next.consent = s.errConsent;
      } else if (!v) next[f] = s.errRequired;
      else if (f === 'email' && !EMAIL.test(v)) next.email = s.errEmail;
    }
    return next;
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length) {
      requestAnimationFrame(() => summaryRef.current?.focus());
      return;
    }
    setStatus('sending');
    try {
      const body = Object.fromEntries(new FormData(form).entries());
      const res = await fetch('/api/lead', {
        method: 'POST',
        headers: { 'content-type': 'application/json', accept: 'application/json' },
        body: JSON.stringify(body),
      });
      setStatus(res.ok ? 'sent' : 'failed');
      if (res.ok) form.reset();
    } catch {
      setStatus('failed');
    }
    requestAnimationFrame(() => statusRef.current?.focus());
  }

  const errorList = FIELDS.filter((f) => errors[f]);
  const input =
    'mt-2 block min-h-11 w-full rounded-tag border border-steel/30 bg-white px-3 py-2 text-steel aria-[invalid=true]:border-error';
  const label = 'font-semibold';
  const hint = 'mt-1 block text-small text-graphite';
  const err = (f: Field) =>
    errors[f] ? (
      <span id={`${f}-error`} className="mt-1 block text-small font-semibold text-error">
        {errors[f]}
      </span>
    ) : null;
  const describe = (f: Field, extra?: string) =>
    [errors[f] ? `${f}-error` : null, extra].filter(Boolean).join(' ') || undefined;
  const req = <span className="font-normal text-graphite"> ({s.required})</span>;

  if (status === 'sent') {
    return (
      <div
        ref={statusRef}
        tabIndex={-1}
        role="status"
        className="rounded-card border-2 border-success bg-white p-6 text-lg font-semibold"
      >
        {s.success}
      </div>
    );
  }

  return (
    <form
      ref={formRef}
      action="/api/lead"
      method="post"
      noValidate
      onSubmit={onSubmit}
      aria-labelledby="quote-form-title"
      className="grid gap-6"
    >
      <h2 id="quote-form-title" className="text-h3">
        {s.heading}
      </h2>
      <input type="hidden" name="locale" value={locale} />
      {/* Spam trap: hidden from people, filled in by bots. */}
      <div aria-hidden="true" className="hidden">
        <label>
          Company website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      {errorList.length > 0 && (
        <div
          ref={summaryRef}
          tabIndex={-1}
          role="alert"
          className="rounded-card border-2 border-error bg-white p-4"
        >
          <p className="font-semibold">{s.errSummary}</p>
          <ul className="mt-2 list-inside list-disc">
            {errorList.map((f) => (
              <li key={f}>
                <a href={`#f-${f}`} className="underline">
                  {f === 'consent'
                    ? s.errConsent
                    : `${s[f as Exclude<Field, 'consent'>]}: ${errors[f]}`}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
      {status === 'failed' && (
        <div
          ref={statusRef}
          tabIndex={-1}
          role="alert"
          className="rounded-card border-2 border-error bg-white p-4 font-semibold"
        >
          {s.failed}
        </div>
      )}

      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label className={label} htmlFor="f-type">
            {s.type} {req}
          </label>
          <select
            id="f-type"
            name="type"
            required
            defaultValue=""
            className={input}
            aria-invalid={Boolean(errors.type)}
            aria-describedby={describe('type')}
          >
            <option value="" disabled>
              {s.select}
            </option>
            {types.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
          {err('type')}
        </div>
        <div>
          <label className={label} htmlFor="f-country">
            {s.country} {req}
          </label>
          <select
            id="f-country"
            name="country"
            required
            defaultValue={locale === 'lt' ? 'LT' : 'CA'}
            className={input}
            aria-invalid={Boolean(errors.country)}
            aria-describedby={describe('country')}
          >
            {locale === 'lt' ? (
              <>
                <option value="LT">{s.countryLT}</option>
                <option value="CA">{s.countryCA}</option>
              </>
            ) : (
              <>
                <option value="CA">{s.countryCA}</option>
                <option value="LT">{s.countryLT}</option>
              </>
            )}
          </select>
          {err('country')}
        </div>
        <div>
          <label className={label} htmlFor="f-city">
            {s.city} {req}
          </label>
          <input
            id="f-city"
            name="city"
            type="text"
            required
            autoComplete="address-level2"
            className={input}
            aria-invalid={Boolean(errors.city)}
            aria-describedby={describe('city')}
          />
          {err('city')}
        </div>
        <div>
          <label className={label} htmlFor="f-name">
            {s.name} {req}
          </label>
          <input
            id="f-name"
            name="name"
            type="text"
            required
            autoComplete="name"
            className={input}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={describe('name')}
          />
          {err('name')}
        </div>
        <div>
          <label className={label} htmlFor="f-email">
            {s.email} {req}
          </label>
          <input
            id="f-email"
            name="email"
            type="email"
            required
            autoComplete="email"
            className={input}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={describe('email')}
          />
          {err('email')}
        </div>
        <div>
          <label className={label} htmlFor="f-phone">
            {s.phone}
          </label>
          <span id="phone-hint" className={hint}>
            {s.phoneHint}
          </span>
          <input
            id="f-phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            className={input}
            aria-describedby="phone-hint"
          />
        </div>
      </div>

      <div>
        <label className={label} htmlFor="f-message">
          {s.message} {req}
        </label>
        <span id="message-hint" className={hint}>
          {s.messageHint}
        </span>
        <textarea
          id="f-message"
          name="message"
          required
          rows={5}
          className={input}
          aria-invalid={Boolean(errors.message)}
          aria-describedby={describe('message', 'message-hint')}
        />
        {err('message')}
      </div>

      <div>
        <label className="flex items-start gap-3" htmlFor="f-consent">
          <input
            id="f-consent"
            name="consent"
            type="checkbox"
            value="yes"
            required
            className="mt-1 size-5 shrink-0 accent-steel"
            aria-invalid={Boolean(errors.consent)}
            aria-describedby={describe('consent')}
          />
          <span>
            {s.consentBefore}{' '}
            <a
              href={privacyHref}
              className="font-semibold underline decoration-amber decoration-2 underline-offset-4"
            >
              {s.privacyLink}
            </a>
            .
          </span>
        </label>
        {err('consent')}
      </div>

      <div>
        <button
          type="submit"
          disabled={status === 'sending'}
          className="btn-tape inline-flex min-h-11 items-center justify-center rounded-tag bg-amber px-6 py-2.5 font-semibold text-steel [--tape:var(--c-steel)] hover:bg-amber-hi disabled:opacity-70"
        >
          {status === 'sending' ? s.sending : s.submit}
        </button>
      </div>
    </form>
  );
}
