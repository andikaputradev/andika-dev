import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { z } from 'zod';

const EDITOR_MARKER = 'ProseMirror';

const budgets: readonly { pattern: RegExp; limitKb: number }[] = [
  { pattern: /^\/admin\/masuk/, limitKb: 175 },
  {
    pattern: /^\/admin\/(?:layanan|produk|portofolio|artikel|testimoni|halaman)\/(?:baru|\[id\])$/,
    limitKb: 230,
  },
  { pattern: /^\/admin\/pengaturan$/, limitKb: 218 },
  { pattern: /^\/admin(?:\/|$)/, limitKb: 205 },
  { pattern: /^\/(?!design(?:\/|$)|_)/, limitKb: 170 },
];

const statsSchema = z.array(
  z.object({ route: z.string(), firstLoadChunkPaths: z.array(z.string()) }),
);

export interface RouteSize {
  route: string;
  kb: number;
  limitKb: number | null;
  hasEditor: boolean;
}

export function limitFor(route: string): number | null {
  return budgets.find(({ pattern }) => pattern.test(route))?.limitKb ?? null;
}

export function budgetProblems(sizes: readonly RouteSize[], editorChunks: number): string[] {
  const problems = sizes.flatMap(({ route, kb, limitKb, hasEditor }) => [
    ...(limitKb !== null && kb > limitKb ? [`${route}: ${kb} kB melampaui ${limitKb} kB`] : []),
    ...(hasEditor ? [`${route}: editor masuk muatan awal`] : []),
  ]);
  for (const route of ['/', '/admin']) {
    if (!sizes.some((size) => size.route === route)) problems.push(`rute ${route} tidak terukur`);
  }
  if (editorChunks === 0)
    problems.push(`penanda ${EDITOR_MARKER} tidak ditemukan pada bundel mana pun`);
  return problems;
}

export function measureRoutes(directory: string): { sizes: RouteSize[]; editorChunks: number } {
  const chunkDirectory = join(directory, 'static', 'chunks');
  const chunks = new Map(
    readdirSync(chunkDirectory)
      .filter((name) => name.endsWith('.js'))
      .map((name) => {
        const content = readFileSync(join(chunkDirectory, name));
        return [name, { gzip: gzipSync(content).length, editor: content.includes(EDITOR_MARKER) }];
      }),
  );
  const stats = statsSchema.parse(
    JSON.parse(readFileSync(join(directory, 'diagnostics', 'route-bundle-stats.json'), 'utf8')),
  );
  const sizes = stats
    .map(({ route, firstLoadChunkPaths }) => {
      const used = firstLoadChunkPaths.map((path) => {
        const chunk = chunks.get(path.slice(path.lastIndexOf('/') + 1));
        if (chunk === undefined) throw new Error(`Berkas ${path} tidak ditemukan`);
        return chunk;
      });
      const bytes = used.reduce((total, chunk) => total + chunk.gzip, 0);
      return {
        route,
        kb: Math.round((bytes / 1024) * 10) / 10,
        limitKb: limitFor(route),
        hasEditor: used.some((chunk) => chunk.editor),
      };
    })
    .sort((a, b) => a.route.localeCompare(b.route));
  return { sizes, editorChunks: [...chunks.values()].filter((chunk) => chunk.editor).length };
}
