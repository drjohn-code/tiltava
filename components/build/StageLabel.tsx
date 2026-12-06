import { getTranslations } from 'next-intl/server';
import type { Locale } from '@/lib/locales';
import { stageNumber, stagePercent, type StageId } from '@/lib/motion/stages';

/** `STAGE 01 · FOUNDATION · 15 %` / `ETAPAS 01 · PAMATAI · 15 %` (§7.5). */
export async function stageLabelText(locale: Locale, stage: StageId, percent?: number) {
  const t = await getTranslations({ locale, namespace: 'stages' });
  const p = percent ?? stagePercent(stage);
  // Non-breaking spaces keep `15 %` and `Stage 01` together on narrow screens.
  return `${t('prefix')}\u00a0${stageNumber(stage)} · ${t(stage)} · ${p}\u00a0%`;
}

/**
 * Stage tag in mono caps. Decorative: the Build Meter's navigation carries the
 * stage names for assistive technology, so the tag is hidden from it.
 */
export async function StageLabel({
  locale,
  stage,
  percent,
  className = '',
}: {
  locale: Locale;
  stage: StageId;
  percent?: number;
  className?: string;
}) {
  return (
    <span aria-hidden="true" className={`mono-label ${className}`}>
      {await stageLabelText(locale, stage, percent)}
    </span>
  );
}
