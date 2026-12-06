import { Hoist } from '@/components/build/Hoist';

import type { Layer } from '@/lib/shared-copy';

/** Swatches in the site's materials: dark metal, chrome, glass, amber, mist. */
const FILLS = [
  'linear-gradient(180deg, #3a4e6b, #0f1b2d)',
  'linear-gradient(90deg, #8fa3bb, #f4f8fc 45%, #a9b6c6 60%, #eef3f9)',
  'linear-gradient(160deg, rgb(143 211 255 / 0.9), rgb(111 168 216 / 0.45))',
  'linear-gradient(180deg, #f6c672, #d08a2c)',
  'linear-gradient(180deg, #c9d2de, #6e7c8f)',
];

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
          className="glass grid grid-cols-[auto_1fr] items-start gap-4 p-4 sm:p-5"
        >
          <span
            aria-hidden="true"
            className="mt-1 block h-10 w-4 rounded-[3px] border border-white/25"
            style={{ background: FILLS[i % FILLS.length] }}
          />
          <div>
            <p className="flex items-baseline gap-3">
              <span className="mono-label text-mist">{String(i + 1).padStart(2, '0')}</span>
              <span className="font-semibold">{layer.name}</span>
            </p>
            <p className="mt-1 text-mist">{layer.text}</p>
          </div>
        </li>
      ))}
    </Hoist>
  );
}
