import { readdirSync, readFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = join(import.meta.dirname, '../..');
const actionsFolder = 'src/app/(admin)/admin/_actions/';
const wrapperImport = /import \{[^}]*\} from '@\/server\/actions\/define-action';/;
const wrappedExport = /^export const \w+ = define(?:Auth)?Action\(/;
const publicAction = {
  path: 'src/features/leads/public/submit-lead.ts',
  export: /^export async function submitLead\(/,
  services: ['leadIntake', 'leadOutbox'],
};
const directive = /(['"`])use server\1/g;

function publicActionProblems(source: string): string[] {
  const { path, services } = publicAction;
  const exported = source.split('\n').filter((line) => /^\s*export\b/.test(line));
  const used = [...source.matchAll(/\bservices\.(\w+)/g)].map(([, name]) => name ?? '');
  return [
    ...(source.startsWith("'use server';\n") ? [] : [`${path}: direktif harus di baris pertama`]),
    ...(exported.length === 1 && publicAction.export.test(exported[0] ?? '')
      ? []
      : [`${path}: hanya submitLead yang boleh diekspor`]),
    ...used
      .filter((name) => !services.includes(name))
      .map((name) => `${path}: aksi publik tidak boleh memakai ${name}`),
  ];
}

function actionProblems(path: string, source: string): string[] {
  const count = [...source.matchAll(directive)].length;
  if (count === 0) return [];
  if (path === publicAction.path) return publicActionProblems(source);
  if (!path.startsWith(actionsFolder)) return [`${path}: Server Action di luar ${actionsFolder}`];
  const problems: string[] = [];
  if (!source.startsWith("'use server';\n")) {
    problems.push(`${path}: direktif harus berada di baris pertama`);
  }
  if (count > 1) problems.push(`${path}: direktif ganda`);
  if (!wrapperImport.test(source)) problems.push(`${path}: pembungkus tidak diimpor`);
  for (const line of source.split('\n')) {
    if (/^\s*export\b/.test(line) && !wrappedExport.test(line)) {
      problems.push(`${path}: ekspor tanpa defineAction: ${line.trim()}`);
    }
  }
  return problems;
}

const sources = readdirSync(join(root, 'src'), { recursive: true, withFileTypes: true })
  .filter((entry) => entry.isFile() && /\.tsx?$/.test(entry.name))
  .map((entry) => {
    const file = join(entry.parentPath, entry.name);
    return {
      path: relative(root, file).split(sep).join('/'),
      source: readFileSync(file, 'utf8'),
    };
  });

describe('Server Action hanya lewat defineAction', () => {
  it('berlaku di seluruh kode sumber', () => {
    const actions = sources.filter(({ path }) => path.startsWith(actionsFolder));
    expect(actions.length).toBeGreaterThan(0);
    for (const { path, source } of actions) {
      expect(source, path).toMatch(/^'use server';\n/);
    }
    expect(sources.flatMap(({ path, source }) => actionProblems(path, source))).toEqual([]);
  });

  it('mengizinkan satu aksi publik yang hanya menerima lead', () => {
    const source = sources.find(({ path }) => path === publicAction.path)?.source ?? '';
    expect(source).toContain('services.leadIntake.submit(');
    expect(actionProblems(publicAction.path, source)).toEqual([]);
    for (const extra of [
      'export async function hapus() {}\n',
      'await services.leads.remove(pelaku, id);\n',
    ]) {
      expect(actionProblems(publicAction.path, `${source}${extra}`)).toHaveLength(1);
    }
  });

  const header =
    "'use server';\n\nimport { defineAction } from '@/server/actions/define-action';\n";
  const file = `${actionsFolder}contoh.ts`;

  it('menerima berkas yang seluruh ekspornya dibungkus', () => {
    expect(actionProblems(file, `${header}export const simpan = defineAction({});\n`)).toEqual([]);
    expect(actionProblems('src/lib/biasa.ts', 'export const nilai = 1;\n')).toEqual([]);
  });

  it.each([
    ['fungsi telanjang', file, `${header}export async function hapus() {}\n`],
    ['fungsi panah telanjang', file, `${header}export const hapus = async () => {};\n`],
    ['ekspor bawaan', file, `${header}export default defineAction({});\n`],
    ['ekspor ulang', file, `${header}export { hapus } from './lain';\n`],
    ['pembungkus tiruan', file, "'use server';\nexport const hapus = defineAction({});\n"],
    ['direktif di dalam fungsi', 'src/app/a.tsx', "async function a() { 'use server'; }\n"],
    ['berkas aksi di tempat lain', 'src/features/a.ts', header],
  ])('menolak %s', (_name, path, source) => {
    expect(actionProblems(path, source)).not.toEqual([]);
  });
});
