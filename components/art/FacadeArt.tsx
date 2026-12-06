import { TowerDrawing } from './MethodArt';
import { ScrollProgress } from './ScrollProgress';

/**
 * Handover, 100 % (§7.9): the finished building at night. As the reader
 * scrolls in, its lights come on floor by floor, then the arches and the
 * dome's lantern (`--p`, globals.css "facade-tower"). Decorative.
 */
export function FacadeArt() {
  return (
    <ScrollProgress className="method-art hero-tower facade-tower" data-step="5">
      <TowerDrawing tag="" uid="ta-facade" />
    </ScrollProgress>
  );
}
