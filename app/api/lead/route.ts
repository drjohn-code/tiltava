import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { isLocale, type Locale } from '@/lib/locales';
import { href } from '@/lib/routes';

/**
 * Quote requests (§10). Validates on the server, routes by country
 * (Canada → LEAD_EMAIL_CA, Lithuania → LEAD_EMAIL_LT) and sends through Resend,
 * plus the optional CRM webhook. Until the email settings exist it answers 503,
 * and the form asks the visitor to phone an office instead: a lead is never
 * silently dropped.
 *
 * Not yet: Turnstile, attachments and the client auto-reply (Phase 4; they
 * need accounts the client hasn't set up). See docs/CONFIRM.md, item 11.
 */
const Lead = z.object({
  locale: z.enum(['lt', 'en']).default('lt'),
  type: z.string().min(1).max(40),
  country: z.enum(['CA', 'LT']),
  city: z.string().trim().min(1).max(120),
  name: z.string().trim().min(1).max(160),
  email: z.email().max(254),
  phone: z.string().trim().max(40).optional().default(''),
  message: z.string().trim().min(1).max(5000),
  consent: z.literal('yes'),
});

type LeadInput = z.infer<typeof Lead>;

/** Best-effort rate limit per IP (per server instance). */
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const hits = new Map<string, number[]>();

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > MAX_PER_WINDOW;
}

async function deliver(lead: LeadInput): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.LEAD_EMAIL_FROM;
  const to = lead.country === 'CA' ? process.env.LEAD_EMAIL_CA : process.env.LEAD_EMAIL_LT;
  const webhook = process.env.LEAD_WEBHOOK_URL;
  if (!key || !from || !to) return false;

  const text = [
    `Project type: ${lead.type}`,
    `Country: ${lead.country}`,
    `City: ${lead.city}`,
    `Name: ${lead.name}`,
    `Email: ${lead.email}`,
    `Phone: ${lead.phone || '-'}`,
    `Page language: ${lead.locale}`,
    '',
    lead.message,
  ].join('\n');

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { authorization: `Bearer ${key}`, 'content-type': 'application/json' },
    body: JSON.stringify({
      from,
      to: [to],
      reply_to: lead.email,
      subject: `Quote request: ${lead.type}, ${lead.city}`,
      text,
    }),
  });
  if (!res.ok) return false;

  if (webhook) {
    // The CRM copy is optional: a failure here doesn't lose the lead.
    await fetch(webhook, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ ...lead, receivedAt: new Date().toISOString() }),
    }).catch(() => undefined);
  }
  return true;
}

export async function POST(request: NextRequest) {
  const isJson = request.headers.get('content-type')?.includes('application/json') ?? false;
  let raw: Record<string, unknown>;
  try {
    raw = isJson
      ? ((await request.json()) as Record<string, unknown>)
      : Object.fromEntries((await request.formData()).entries());
  } catch {
    return NextResponse.json({ ok: false, error: 'bad_request' }, { status: 400 });
  }

  const locale: Locale = isLocale(raw.locale) ? raw.locale : 'lt';
  const respond = (ok: boolean, status: number, error?: string) =>
    isJson
      ? NextResponse.json({ ok, ...(error ? { error } : {}) }, { status })
      : NextResponse.redirect(
          new URL(`${href(locale, 'contact')}#${ok ? 'lead-sent' : 'lead-failed'}`, request.url),
          303,
        );

  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown';
  if (rateLimited(ip)) return respond(false, 429, 'rate_limited');

  // Honeypot: people never fill in `website`; bots do. Answer as if it worked.
  if (typeof raw.website === 'string' && raw.website.trim()) return respond(true, 200);

  const parsed = Lead.safeParse(raw);
  if (!parsed.success) return respond(false, 422, 'invalid');

  try {
    const sent = await deliver(parsed.data);
    return sent ? respond(true, 200) : respond(false, 503, 'not_configured');
  } catch {
    return respond(false, 502, 'delivery_failed');
  }
}
