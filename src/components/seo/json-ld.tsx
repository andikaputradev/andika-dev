import { serializeGraph, type Graph } from '@/lib/seo/json-ld';

export function JsonLd({ graph }: Readonly<{ graph: Graph }>) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializeGraph(graph) }}
    />
  );
}
