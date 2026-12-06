import { ConstructionField } from '@/components/art/ConstructionField';
import { BuildingDrawing } from '@/components/art/MethodArt';
import { HeroScene, type HeroSceneLabels } from '@/components/three/HeroScene';
import { Button } from '@/components/ui/Button';
import { Confirmable } from '@/components/ui/Confirmable';

export interface HeroContent {
  eyebrow: string;
  h1: string;
  lead: string;
  ctaPrimary: string;
  ctaSecondary: string;
  trust?: string[];
}

/**
 * Hero, "Site survey, 0 %" (§7.4). The text column is server-rendered and is
 * the LCP element; nothing animates it in. The visual on the right is the
 * static illustration, which <HeroScene /> replaces with the 3D build-up when
 * the device can run it.
 */
export function Hero({
  content,
  quoteHref,
  methodHref,
  sceneLabels,
}: {
  content: HeroContent;
  quoteHref: string;
  methodHref: string;
  sceneLabels: HeroSceneLabels;
}) {
  return (
    <section
      id="survey"
      aria-labelledby="hero-title"
      className="relative isolate overflow-clip text-lime"
      data-stage="0"
    >
      <div aria-hidden="true" className="absolute inset-0 -z-10 blueprint-grid-dark" />
      <ConstructionField seed="home-hero" count={9} />
      <div className="hero-stage container-site grid items-center gap-10 py-14 sm:py-20 lg:grid-cols-12 lg:gap-6 lg:py-24">
        <div className="lg:col-span-6 xl:col-span-5">
          <p className="mono-label text-amber">{content.eyebrow}</p>
          <h1 id="hero-title" className="mt-5">
            {content.h1}
          </h1>
          <p className="mt-6 max-w-lg text-lg text-mist">{content.lead}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button href={quoteHref} tone="dark">
              {content.ctaPrimary}
            </Button>
            <Button href={methodHref} variant="secondary" tone="dark">
              {content.ctaSecondary}
            </Button>
          </div>
          {content.trust?.length ? (
            <ul className="mt-8 flex flex-wrap gap-x-3 gap-y-2 mono-label text-mist">
              {content.trust.map((item, i) => (
                <li key={item} className="flex items-center gap-3">
                  {i > 0 && <span aria-hidden="true">·</span>}
                  <span>
                    <Confirmable text={item} />
                  </span>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
        <div className="hero-visual relative mx-auto w-full max-w-md lg:col-span-6 lg:max-w-none xl:col-span-7">
          <div className="hero-fallback method-art hero-tower" data-step="5">
            <BuildingDrawing tag="" uid="ta-hero" />
          </div>
          <HeroScene labels={sceneLabels} />
        </div>
      </div>
    </section>
  );
}
