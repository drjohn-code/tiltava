/**
 * Visitor country for the language *suggestion* banner only (§3, §5). Pages
 * are static, so they can't read the country header at render time. The
 * banner calls this only when the browser languages include neither lt nor
 * en. No cookie is set and nothing is stored.
 */
export const dynamic = 'force-dynamic';

export function GET(request: Request) {
  const raw = request.headers.get('x-vercel-ip-country');
  const country = raw && /^[A-Z]{2}$/.test(raw) ? raw : null;
  return Response.json(
    { country },
    { headers: { 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex' } },
  );
}
