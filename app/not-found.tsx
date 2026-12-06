import Link from 'next/link';
import { Logo } from '@/components/ui/Logo';
import { fontVariables } from '@/lib/fonts';
import lt from '@/messages/lt.json';
import en from '@/messages/en.json';
import './globals.css';

/**
 * 404 for addresses outside /lt and /en. We can't know the language, so it
 * shows both and links to both home pages. Never redirects.
 */
export default function GlobalNotFound() {
  return (
    <html lang="lt" className={fontVariables}>
      <head>
        {/* Next doesn't apply route metadata to a not-found page with its own <html>. */}
        <title>{`${lt['404'].metaTitle} · ${en['404'].metaTitle}`}</title>
        <meta name="robots" content="noindex, follow" />
      </head>
      <body className="min-h-svh blueprint-grid">
        <main className="container-site flex min-h-svh flex-col justify-center gap-12 py-16">
          <Logo variant="light" layout="horizontal" />
          <div className="grid gap-12 md:grid-cols-2">
            <section>
              <p className="mono-label text-graphite">404</p>
              <h1 className="mt-3 text-h2">{lt['404'].title}</h1>
              <p className="mt-4 text-graphite">{lt['404'].body}</p>
              <Link
                href="/lt"
                className="mt-6 inline-flex min-h-11 items-center rounded-tag bg-amber px-5 font-semibold text-steel"
              >
                {lt['404'].home}
              </Link>
            </section>
            <section lang="en">
              <p className="mono-label text-graphite">404</p>
              <h2 className="mt-3">{en['404'].title}</h2>
              <p className="mt-4 text-graphite">{en['404'].body}</p>
              <Link
                href="/en"
                className="mt-6 inline-flex min-h-11 items-center rounded-tag border-2 border-steel px-5 font-semibold text-steel"
              >
                {en['404'].home}
              </Link>
            </section>
          </div>
        </main>
      </body>
    </html>
  );
}
