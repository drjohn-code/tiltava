import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { notFound } from 'next/navigation';
import { hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ConsentBanner } from '@/components/layout/ConsentBanner';
import { routing } from '@/i18n/routing';
import { fontVariables } from '@/lib/fonts';
import { MOTION_BOOT_SCRIPT } from '@/lib/motion/boot';
import { href } from '@/lib/routes';
import { SITE_NAME, SITE_URL } from '@/lib/site';
import '../globals.css';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: SITE_NAME,
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: '16x16 32x32 48x48' },
      { url: '/icon.svg', type: 'image/svg+xml' },
    ],
    apple: [{ url: '/apple-icon.png', sizes: '180x180' }],
  },
  formatDetection: { telephone: false, email: false, address: false },
};

export const viewport: Viewport = {
  themeColor: '#F5F2EC',
  width: 'device-width',
  initialScale: 1,
};

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations({ locale });

  return (
    // The boot script adds motion classes to <html> before hydration.
    <html lang={locale} className={fontVariables} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: MOTION_BOOT_SCRIPT }} />
      </head>
      <body>
        <a href="#main" className="skip-link">
          {t('a11y.skip')}
        </a>
        {children}
        <ConsentBanner
          policyHref={href(locale, 'cookies')}
          strings={{
            title: t('consent.title'),
            text: t('consent.text'),
            accept: t('consent.accept'),
            reject: t('consent.reject'),
            settings: t('consent.settings'),
            save: t('consent.save'),
            policy: t('consent.policy'),
            alwaysOn: t('consent.alwaysOn'),
            necessary: t('consent.necessary'),
            necessaryText: t('consent.necessaryText'),
            analytics: t('consent.analytics'),
            analyticsText: t('consent.analyticsText'),
            marketing: t('consent.marketing'),
            marketingText: t('consent.marketingText'),
          }}
        />
      </body>
    </html>
  );
}
