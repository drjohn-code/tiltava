import type { Metadata } from 'next';
import { SiteLink as Link } from '@/components/ui/SiteLink';
import { BuildSection } from '@/components/build/BuildSection';
import { MotionRuntime } from '@/components/build/MotionRuntime';
import { Logo } from '@/components/ui/Logo';
import { fontVariables } from '@/lib/fonts';
import { MOTION_BOOT_SCRIPT } from '@/lib/motion/boot';
import type { Locale } from '@/lib/locales';
import { href } from '@/lib/routes';
import en from '@/messages/en.json';
import lt from '@/messages/lt.json';
import './globals.css';

export const metadata: Metadata = {
  title: `${lt['404'].metaTitle} · ${en['404'].metaTitle}`,
  robots: { index: false, follow: true },
};

const COPY: Record<Locale, Pick<typeof lt, '404'>> = { lt, en };

/**
 * The 404 page for every unknown address (§8.1, §8.14).
 *
 * Next.js serves this page prerendered, so it is complete HTML with a 404
 * status, readable without JavaScript. (In Next 16.5 a `notFound()` thrown
 * while rendering returns an empty shell that only the browser fills in, so
 * unknown URLs are left unmatched instead: see `dynamicParams` in
 * app/[locale]/layout.tsx.) One static page serves /lt/… and /en/… alike, so
 * it speaks both languages. Scaffolding goes up around the message and stays
 * up: this page isn't built. Never redirects.
 */
export default function GlobalNotFound() {
  return (
    <html lang="lt" className={fontVariables} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: MOTION_BOOT_SCRIPT }} />
      </head>
      <body>
        <main id="main">
          <BuildSection
            id="not-found"
            locale="lt"
            stage="survey"
            hoist={false}
            strike={false}
            density="light"
            label="404"
            className="min-h-svh"
            innerClassName="flex min-h-svh flex-col justify-center gap-12"
          >
            <Logo variant="light" layout="horizontal" />
            <div className="grid gap-12 md:grid-cols-2">
              {(['lt', 'en'] as const).map((locale) => {
                const t = COPY[locale]['404'];
                const Heading = locale === 'lt' ? 'h1' : 'h2';
                return (
                  <section key={locale} lang={locale} aria-labelledby={`nf-${locale}`}>
                    <Heading id={`nf-${locale}`} className="text-h2">
                      {t.title}
                    </Heading>
                    <p className="mt-4 text-graphite">{t.body}</p>
                    <ul className="mt-6 flex flex-wrap gap-3">
                      <li>
                        <Link
                          href={href(locale, 'home')}
                          className="btn-tape inline-flex min-h-11 items-center rounded-tag bg-amber px-5 font-semibold text-steel [--tape:var(--c-steel)]"
                        >
                          {t.home}
                        </Link>
                      </li>
                      <li>
                        <Link
                          href={href(locale, 'services')}
                          className="btn-tape inline-flex min-h-11 items-center rounded-tag border-2 border-steel px-5 font-semibold text-steel [--tape:var(--c-steel)]"
                        >
                          {t.services}
                        </Link>
                      </li>
                      <li>
                        <Link
                          href={href(locale, 'contact')}
                          className="inline-flex min-h-11 items-center px-2 font-semibold text-steel underline decoration-amber decoration-2 underline-offset-4"
                        >
                          {t.contact}
                        </Link>
                      </li>
                    </ul>
                  </section>
                );
              })}
            </div>
          </BuildSection>
        </main>
        <MotionRuntime />
      </body>
    </html>
  );
}
