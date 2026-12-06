import type { Graph } from 'schema-dts';

/** Serialises a JSON-LD graph safely into a script tag. */
export function JsonLd({ data }: { data: Graph }) {
  const json = JSON.stringify(data).replace(/</g, '\\u003c');
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
