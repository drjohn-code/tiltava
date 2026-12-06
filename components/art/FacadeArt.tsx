import { BuildingDrawing } from './MethodArt';
import { ScrollProgress } from './ScrollProgress';

/**
 * Handover, 100 % (§7.9): the finished capitol at dusk. As the reader
 * scrolls in, the drum's glass and the dome's lantern light up (`--p`,
 * globals.css "facade-tower"). Decorative.
 */
export function FacadeArt() {
  return (
    <ScrollProgress className="method-art hero-tower facade-tower" data-step="5">
      <BuildingDrawing tag="" uid="ta-facade" />
    </ScrollProgress>
  );
}
