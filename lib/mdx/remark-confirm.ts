import { splitConfirm } from '../confirm';

/**
 * Remark plugin: wraps `[CONFIRM: …]` / `[PATVIRTINTI: …]` in MDX text in
 * `<mark className="confirm-marker">` so unconfirmed facts are impossible to miss.
 */
interface Node {
  type: string;
  value?: string;
  children?: Node[];
  [key: string]: unknown;
}

function markerNode(value: string): Node {
  return {
    type: 'mdxJsxTextElement',
    name: 'mark',
    attributes: [{ type: 'mdxJsxAttribute', name: 'className', value: 'confirm-marker' }],
    children: [{ type: 'text', value }],
  };
}

function transform(node: Node): void {
  if (!node.children) return;
  const next: Node[] = [];
  for (const child of node.children) {
    if (child.type === 'text' && typeof child.value === 'string') {
      const parts = splitConfirm(child.value);
      if (parts.some((p) => p.type === 'marker')) {
        for (const p of parts) {
          next.push(p.type === 'marker' ? markerNode(p.value) : { type: 'text', value: p.value });
        }
        continue;
      }
    }
    transform(child);
    next.push(child);
  }
  node.children = next;
}

export function remarkConfirmMarkers() {
  return (tree: Node) => transform(tree);
}
