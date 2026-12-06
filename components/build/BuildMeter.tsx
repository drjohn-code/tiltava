import type { CSSProperties } from 'react';
import { getTranslations } from 'next-intl/server';
import type { Locale } from '@/lib/locales';
import { METER_BLOCKS } from '@/lib/motion/meter';
import { formatMeterPercent, stagePercent, type PageStage } from '@/lib/motion/stages';
import { BuildMeterClient } from './BuildMeterClient';

/**
 * The Build Meter (BUILD-PROMPT §7.3): 0 % (site survey) → 100 % (handover).
 *
 * - Desktop (≥ 1024 px): a slim gauge fixed to the right edge. A column of
 *   stacked blocks fills in steel with the active block in amber; the stage
 *   ticks are real links to the sections (`<nav aria-label="Build stages">`)
 *   and show their label on hover or focus.
 * - Mobile: a 3 px bar under the header plus the current stage name.
 *
 * The navigation is server-rendered and works without JavaScript; the
 * readout and fill only appear when JavaScript runs (the `js` class).
 */
export async function BuildMeter({ locale, stages }: { locale: Locale; stages: PageStage[] }) {
  const t = await getTranslations({ locale });
  const items = stages.map((s) => {
    const percent = s.percent ?? stagePercent(s.stage);
    return { anchor: s.anchor, percent, name: t(`stages.${s.stage}`) };
  });
  const first = items[0];

  return (
    <div className="build-meter" data-build-meter="">
      <div className="build-meter__mobile">
        <div
          role="meter"
          aria-label={t('meter.label')}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={0}
          aria-valuetext={first ? `${formatMeterPercent(0)} · ${first.name}` : undefined}
          className="build-meter__bar"
          data-meter-value=""
        >
          <span className="build-meter__bar-fill" />
        </div>
        <p aria-hidden="true" className="build-meter__now mono-label">
          <span data-meter-percent="">{formatMeterPercent(0)}</span>
          {' · '}
          <span data-meter-stage="">{first?.name}</span>
        </p>
      </div>

      <nav aria-label={t('meter.nav')} className="build-meter__gauge">
        <div
          role="meter"
          aria-label={t('meter.label')}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={0}
          className="build-meter__readout mono-label"
          data-meter-value=""
        >
          <span aria-hidden="true" data-meter-percent="">
            {formatMeterPercent(0)}
          </span>
        </div>
        <div className="build-meter__track">
          <ol aria-hidden="true" className="build-meter__blocks">
            {Array.from({ length: METER_BLOCKS }, (_, i) => (
              <li key={i} className="build-meter__block" data-meter-block="" />
            ))}
          </ol>
          <ol className="build-meter__stages">
            {items.map((item) => (
              <li
                key={item.anchor}
                className="build-meter__stage"
                style={{ '--at': item.percent } as CSSProperties}
              >
                <a href={`#${item.anchor}`} className="build-meter__link" data-meter-link="">
                  <span className="build-meter__tick" aria-hidden="true" />
                  <span className="build-meter__label mono-label">
                    {item.name} · {item.percent} %
                  </span>
                </a>
              </li>
            ))}
          </ol>
        </div>
      </nav>

      <BuildMeterClient stages={items} />
    </div>
  );
}
