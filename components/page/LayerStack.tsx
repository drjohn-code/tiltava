import { Hoist } from '@/components/build/Hoist';

import type { Layer } from '@/lib/shared-copy';

const FILLS = ['#0F1B2D', '#E7E1D5', '#3A4E6B', '#E9A23B', '#F5F2EC'];

/**
 * The wall assembly as an HTML list (§7.7 fallback): each layer with a swatch,
 * its name and what it does. The interactive exploded view arrives later; this
 * is its accessible equivalent.
 */
export function LayerStack({ layers }: { layers: readonly Layer[] }) {
  return (
    <Hoist as="ol" className="grid gap-3">
      {layers.map((layer, i) => (
        <li
          key={layer.name}
          data-layer={i}
          className="grid grid-cols-[auto_1fr] items-start gap-4 rounded-card border border-lime-2 bg-white/60 p-4 sm:p-5"
        >
          <span
            aria-hidden="true"
            className="mt-1 block h-10 w-4 rounded-[2px] border border-steel/20"
            style={{ background: FILLS[i % FILLS.length] }}
          />
          <div>
            <p className="flex items-baseline gap-3">
              <span className="mono-label text-graphite">{String(i + 1).padStart(2, '0')}</span>
              <span className="font-semibold">{layer.name}</span>
            </p>
            <p className="mt-1 text-graphite">{layer.text}</p>
          </div>
        </li>
      ))}
    </Hoist>
  );
}
