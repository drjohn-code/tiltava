import { Hoist } from '@/components/build/Hoist';

import type { MethodStep } from '@/lib/shared-copy';

/** The six-stage method (§8.2, section 3), as numbered cards. */
export function MethodSteps({
  steps,
  getLabel,
  tone = 'dark',
  showGet = false,
}: {
  steps: readonly MethodStep[];
  getLabel: string;
  tone?: 'light' | 'dark';
  showGet?: boolean;
}) {
  void tone;
  const muted = 'text-mist';
  const accent = 'text-amber';
  return (
    <Hoist as="ol" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {steps.map((step, i) => (
        <li key={step.name} className="glass card-lift flex flex-col p-6">
          <span className={`mono-label ${accent}`}>{String(i + 1).padStart(2, '0')}</span>
          <h3 className="mt-3 text-h3">{step.name}</h3>
          <p className={`mt-3 ${muted}`}>{step.text}</p>
          {showGet && (
            <p className="mt-auto pt-5 text-small">
              <span className={`mono-label ${accent}`}>{getLabel}: </span>
              <span className={muted}>{step.get}</span>
            </p>
          )}
        </li>
      ))}
    </Hoist>
  );
}
