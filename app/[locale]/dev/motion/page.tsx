import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { notFound } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';
import { BuildSection } from '@/components/build/BuildSection';
import { Hoist } from '@/components/build/Hoist';
import { MotionStatus } from '@/components/dev/MotionStatus';
import { SiteFrame } from '@/components/layout/SiteFrame';
import { Button } from '@/components/ui/Button';
import { isLocale } from '@/lib/locales';
import type { PageStage } from '@/lib/motion/stages';
import { features } from '@/lib/site';

/**
 * Motion test page (BUILD-PROMPT §14, phase 2): every part of the
 * Construction Sequence on one page, for review and for the e2e tests.
 * Never built for production (see `features.devPages`), never indexed.
 * Placeholder copy is English in both locales; the stage labels and the
 * Build Meter use the page's language.
 */
export const metadata: Metadata = {
  title: 'Motion system test | Tiltava',
  robots: { index: false, follow: false },
};

const STAGES: PageStage[] = [
  { anchor: 'survey', stage: 'survey' },
  { anchor: 'foundation', stage: 'foundation' },
  { anchor: 'structure', stage: 'structure' },
  { anchor: 'envelope', stage: 'envelope' },
  { anchor: 'systems', stage: 'systems' },
  { anchor: 'finishes', stage: 'finishes' },
  { anchor: 'handover', stage: 'handover' },
];

const STEPS = ['Scan', 'Model', 'Simulate', 'Plan', 'Build', 'Verify'];
const LAYERS = ['Structure', 'Insulation', 'Air and vapour control', 'Cladding', 'Interior finish'];

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Hoist className="rounded-card border border-lime-2 bg-white/60 p-6 shadow-iso">
      <h3 className="text-xl">{title}</h3>
      <p className="mt-2 text-graphite">{children}</p>
    </Hoist>
  );
}

export default async function MotionTestPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale) || !features.devPages) notFound();
  setRequestLocale(locale);
  const lang = locale === 'lt' ? 'en' : undefined;

  return (
    <SiteFrame locale={locale} page={null} stages={STAGES}>
      <section
        id="survey"
        aria-labelledby="motion-title"
        className="relative isolate bg-steel text-lime"
        lang={lang}
      >
        <div aria-hidden="true" className="absolute inset-0 -z-10 blueprint-grid-dark" />
        <div className="container-site py-14 sm:py-20">
          <p className="mono-label text-amber">Development · not built for production</p>
          <h1 id="motion-title" className="mt-5 max-w-4xl">
            Motion system test page
          </h1>
          <p className="mt-6 max-w-2xl text-lg text-mist">
            Every part of the Construction Sequence on one page: the scaffold reveal in once and
            scrub mode, light and dark tones, three scaffold densities and the Build Meter. Scroll
            slowly to watch each stage; jump with the links below to check that jumps skip to the
            final state.
          </p>
          <ul className="mt-8 flex flex-wrap gap-3">
            <li>
              <Button href="?motion=full" variant="secondary" tone="dark">
                Full motion
              </Button>
            </li>
            <li>
              <Button href="?motion=lite" variant="secondary" tone="dark">
                Lite (200 ms fade)
              </Button>
            </li>
            <li>
              <Button href="?motion=off" variant="secondary" tone="dark">
                Motion off
              </Button>
            </li>
            <li>
              <Button href="#envelope" variant="ghost" tone="dark">
                Jump to Envelope
              </Button>
            </li>
          </ul>
          <MotionStatus />
        </div>
      </section>

      <BuildSection
        id="foundation"
        locale={locale}
        stage="foundation"
        labelledBy="foundation-title"
      >
        <div lang={lang}>
          <Hoist as="h2" id="foundation-title" cable className="max-w-3xl">
            Once mode: set-out, scaffold, hoist, strike
          </Hoist>
          <Hoist as="p" className="mt-6 max-w-2xl text-lg text-graphite">
            The sequence plays once when the top of the section reaches 80 % of the viewport and
            takes 1.6 s (1.1 s on phones). Only the corner brackets and the dimension line stay
            behind.
          </Hoist>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <Card title="Standards">Rise from their base plates, bottom-up and left to right.</Card>
            <Card title="Ledgers">Snap across at every lift.</Card>
            <Card title="Braces">Draw diagonally in every third bay.</Card>
            <Card title="Couplers">Pop in amber at every joint.</Card>
          </div>
        </div>
      </BuildSection>

      <BuildSection
        id="structure"
        locale={locale}
        stage="structure"
        mode="scrub"
        tone="dark"
        steps={STEPS.length}
        labelledBy="structure-title"
        innerClassName="lg:flex lg:min-h-svh lg:flex-col lg:justify-center"
      >
        <div lang={lang} className="grid gap-10 lg:grid-cols-2">
          <div>
            <Hoist as="h2" id="structure-title" cable>
              Scrub mode: pinned storytelling
            </Hoist>
            <Hoist as="ol" className="mt-8 divide-y divide-steel-3 border-y border-steel-3">
              {STEPS.map((step, i) => (
                <li
                  key={step}
                  data-build-step=""
                  className="flex items-baseline gap-4 py-3 text-mist transition-colors aria-[current=step]:text-lime"
                >
                  <span className="mono-label text-amber">{String(i + 1).padStart(2, '0')}</span>
                  <span className="text-lg font-semibold">{step}</span>
                </li>
              ))}
            </Hoist>
          </div>
          <Hoist as="p" className="max-w-xl self-center text-lg text-mist">
            On desktop this section is pinned for 300 vh. The active step follows the scroll, the
            Build Meter moves from 35 % towards 55 %, and the scaffold strikes over the last 15 % of
            the pin. On phones, in lite mode and with reduced motion it plays once without pinning.
          </Hoist>
        </div>
      </BuildSection>

      <BuildSection
        id="envelope"
        locale={locale}
        stage="envelope"
        density="dense"
        labelledBy="envelope-title"
      >
        <div lang={lang}>
          <Hoist as="h2" id="envelope-title" cable className="max-w-3xl">
            Dense scaffold, light tone
          </Hoist>
          <Hoist as="p" className="mt-6 max-w-2xl text-lg text-graphite">
            Dense sections use 120 px bays and 90 px lifts. Large sections merge scaffold parts so
            the overlay never exceeds 250 SVG elements.
          </Hoist>
          <Hoist as="ol" className="mt-10 grid gap-3 sm:grid-cols-5">
            {LAYERS.map((layer, i) => (
              <li key={layer} className="rounded-card border border-lime-2 p-4">
                <span className="mono-label text-graphite">{String(i + 1).padStart(2, '0')}</span>
                <p className="mt-2 font-semibold">{layer}</p>
              </li>
            ))}
          </Hoist>
        </div>
      </BuildSection>

      <BuildSection
        id="systems"
        locale={locale}
        stage="systems"
        tone="dark"
        density="light"
        labelledBy="systems-title"
      >
        <div lang={lang}>
          <Hoist as="h2" id="systems-title" cable className="max-w-3xl">
            Light scaffold, dark tone
          </Hoist>
          <Hoist as="p" className="mt-6 max-w-2xl text-lg text-mist">
            Light sections use 160 px bays and 120 px lifts. On dark sections the scaffold is drawn
            in blueprint line colour; the couplers are always amber.
          </Hoist>
        </div>
      </BuildSection>

      <BuildSection id="finishes" locale={locale} stage="finishes" labelledBy="finishes-title">
        <div lang={lang}>
          <Hoist as="h2" id="finishes-title" cable className="max-w-3xl">
            A section taller than the screen
          </Hoist>
          <Hoist as="p" className="mt-6 max-w-2xl text-lg text-graphite">
            The scaffold stands on the section&rsquo;s bottom edge and rises past the fold. Text
            never stays hidden for more than 700 ms after the section enters the viewport.
          </Hoist>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            <Card title="Keyboard">
              Tabbing into a section that hasn&rsquo;t played finishes it.
            </Card>
            <Card title="Anchors">Jumping to a section shows its final state at once.</Card>
            <Card title="Find in page">Landing mid-section skips the animation.</Card>
          </div>
          <div className="mt-12 grid gap-6 md:grid-cols-2">
            {[1, 2, 3, 4].map((n) => (
              <Hoist key={n} as="p" className="text-graphite">
                Filler paragraph {n} to make this section tall. The hoist staggers blocks in
                document order: heading, then text, then cards, so long sections settle from the top
                down.
              </Hoist>
            ))}
          </div>
        </div>
      </BuildSection>

      <BuildSection
        id="handover"
        locale={locale}
        stage="handover"
        tone="dark"
        labelledBy="handover-title"
      >
        <div lang={lang}>
          <Hoist as="h2" id="handover-title" cable className="max-w-3xl">
            Handover, 100 %
          </Hoist>
          <Hoist as="p" className="mt-6 max-w-2xl text-lg text-mist">
            At the bottom of the page the Build Meter reads 100 %.
          </Hoist>
          <Hoist className="mt-8">
            <Button href="#survey" tone="dark">
              Back to the top
            </Button>
          </Hoist>
        </div>
      </BuildSection>
    </SiteFrame>
  );
}
