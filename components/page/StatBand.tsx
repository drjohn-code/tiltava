import { CountUp } from '@/components/art/CountUp';
import { Hoist } from '@/components/build/Hoist';

/** Stat band (§6.6): real numbers only. */
export function StatBand({ stats }: { stats: readonly { value: string; label: string }[] }) {
  return (
    <Hoist
      as="dl"
      className="grid gap-px overflow-hidden rounded-card bg-steel-3 sm:grid-cols-2 lg:grid-cols-4"
    >
      {stats.map((s) => (
        <div key={s.label} className="flex flex-col-reverse gap-2 bg-steel p-6">
          <dt className="text-mist">{s.label}</dt>
          <dd className="font-display text-5xl font-semibold text-amber [font-stretch:112%]">
            <CountUp value={s.value} />
          </dd>
        </div>
      ))}
    </Hoist>
  );
}
