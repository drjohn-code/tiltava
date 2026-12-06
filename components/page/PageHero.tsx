import type { ReactNode } from 'react';
import { ConstructionField, SurveyDial } from '@/components/art/ConstructionField';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import type { Crumb } from '@/lib/jsonld';

/**
 * Inner-page header, "Site survey, 0 %": breadcrumbs, H1 and the direct-answer
 * lead. Server-rendered and never animated (it holds the LCP text).
 */
export function PageHero({
  crumbs,
  breadcrumbLabel,
  eyebrow,
  title,
  lead,
  children,
  aside,
}: {
  crumbs: readonly Crumb[];
  breadcrumbLabel: string;
  eyebrow?: string;
  title: string;
  lead?: string;
  /** Actions under the lead (buttons, market tags). */
  children?: ReactNode;
  /** Right column on large screens (an icon, an office card). */
  aside?: ReactNode;
}) {
  return (
    <section
      id="survey"
      aria-labelledby="page-title"
      className="page-hero relative isolate overflow-clip"
      data-stage="0"
    >
      <div aria-hidden="true" className="page-hero__field absolute inset-0 -z-10 blueprint-grid" />
      {!aside && <SurveyDial />}
      <ConstructionField seed={`hero-${title}`} count={10} />
      <div className="container-site grid gap-10 py-10 sm:py-14 lg:grid-cols-12 lg:py-20">
        <div className={aside ? 'lg:col-span-7 xl:col-span-8' : 'lg:col-span-10 xl:col-span-9'}>
          <Breadcrumbs items={crumbs} label={breadcrumbLabel} />
          {eyebrow && <p className="mt-8 mono-label text-mist">{eyebrow}</p>}
          <h1 id="page-title" className={eyebrow ? 'mt-3' : 'mt-8'}>
            {title}
          </h1>
          {lead && <p className="mt-6 max-w-3xl text-lg text-mist">{lead}</p>}
          {children && <div className="mt-8">{children}</div>}
        </div>
        {aside && <div className="lg:col-span-5 lg:self-end xl:col-span-4">{aside}</div>}
      </div>
    </section>
  );
}
