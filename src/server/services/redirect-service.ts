import { z } from 'zod';
import {
  analyzeChain,
  isReserved,
  MAX_CSV_ROWS,
  normalizeFromPath,
  normalizeToPath,
  parseCode,
  parseRedirectCsv,
  retargetInMap,
  type RedirectCode,
} from '@/features/redirects/domain';
import { auditDiff } from '@/features/content/diff';
import { MAX_BULK } from '@/features/content/entities';
import { cacheTags, isStaticPublicPath, parseDetailPath } from '@/lib/routes';
import type { Actor } from '@/server/actor';
import type { Clock } from '@/server/clock';
import type { DbExecutor, WriteTx } from '@/server/db/types';
import { ConflictError, NotFoundError, ValidationError } from '@/server/errors';
import { publicTargets } from '@/server/repositories/content/lifecycle';
import type { Page } from '@/server/repositories/pagination';
import {
  deleteRedirects,
  findRedirect,
  insertRedirects,
  listRedirects,
  lockRedirects,
  redirectMap,
  retargetRedirects,
  updateRedirect,
  type RedirectListQuery,
  type RedirectRecord,
  type RedirectValues,
} from '@/server/repositories/redirect-repository';
import type { UnitOfWork } from '@/server/unit-of-work';

export interface RedirectInput {
  from: string;
  to: string;
  code: number;
  flatten: boolean;
}

export interface ImportRow {
  line: number;
  from: string;
  to: string | null;
  code: number;
  problem: string | null;
  note: string | null;
}

export interface ImportPreview {
  rows: ImportRow[];
  errors: string[];
  valid: number;
}

type Checked = Pick<RedirectValues, 'fromPath' | 'toPath' | 'statusCode'>;
type CheckResult =
  | { ok: true; rule: Checked; note: string | null }
  | { ok: false; field: 'from' | 'to' | 'code'; reason: string };

export function createRedirectService({ uow, clock }: { uow: UnitOfWork; clock: Clock }) {
  function normalize(input: RedirectInput): CheckResult {
    const from = normalizeFromPath(input.from);
    if (!from.ok) return { ok: false, field: 'from', reason: from.reason };
    const statusCode: RedirectCode | undefined = parseCode(input.code);
    if (statusCode === undefined) {
      return { ok: false, field: 'code', reason: 'kode harus 301, 302, 307, 308, atau 410' };
    }
    if (statusCode === 410) {
      return input.to.trim() === ''
        ? { ok: true, rule: { fromPath: from.path, toPath: null, statusCode }, note: null }
        : { ok: false, field: 'to', reason: 'kode 410 tidak memakai tujuan' };
    }
    const to = normalizeToPath(input.to);
    return to.ok
      ? { ok: true, rule: { fromPath: from.path, toPath: to.path, statusCode }, note: null }
      : { ok: false, field: 'to', reason: to.reason };
  }

  async function occupied(db: DbExecutor, paths: readonly string[]): Promise<Set<string>> {
    const parsed = paths.flatMap((path) => {
      const target = parseDetailPath(path);
      return target === undefined ? [] : [{ path, ...target }];
    });
    const live = await publicTargets(db, parsed);
    return new Set([
      ...paths.filter((path) => isStaticPublicPath(path) || isReserved(path)),
      ...parsed.filter((item) => live.has(`${item.entity}:${item.slug}`)).map((item) => item.path),
    ]);
  }

  function checkRule(
    rule: Checked,
    map: ReadonlyMap<string, string | null>,
    taken: ReadonlySet<string>,
    flatten: boolean,
  ): CheckResult {
    if (taken.has(rule.fromPath)) {
      return { ok: false, field: 'from', reason: 'path ini masih dipakai halaman yang terbit' };
    }
    if (map.has(rule.fromPath)) {
      return { ok: false, field: 'from', reason: 'path asal sudah punya redirect' };
    }
    const chain = analyzeChain(rule, map);
    if (chain.loop) return { ok: false, field: 'to', reason: 'redirect ini membentuk lingkaran' };
    if (!flatten && [...map.values()].includes(rule.fromPath)) {
      return {
        ok: false,
        field: 'to',
        reason: 'path asal masih menjadi tujuan redirect lain; ratakan rantai',
      };
    }
    if (chain.hops.length === 0) return { ok: true, rule, note: null };
    if (!flatten) {
      return {
        ok: false,
        field: 'to',
        reason: `tujuan masih dialihkan lagi ke ${chain.finalTarget ?? 'halaman 410'}; ratakan rantai`,
      };
    }
    return {
      ok: true,
      rule:
        chain.finalTarget === null
          ? { ...rule, toPath: null, statusCode: 410 }
          : { ...rule, toPath: chain.finalTarget },
      note: `Rantai diratakan ke ${chain.finalTarget ?? 'kode 410'}`,
    };
  }

  async function flattenIncoming(
    tx: WriteTx,
    rules: readonly Checked[],
    now: Date,
  ): Promise<number> {
    let flattened = 0;
    for (const { fromPath, toPath } of rules) {
      flattened += await retargetRedirects(tx, fromPath, toPath, now);
    }
    return flattened;
  }

  function settled(rule: Checked, map: ReadonlyMap<string, string | null>): Checked {
    const toPath = map.get(rule.fromPath) ?? null;
    return toPath === null ? { ...rule, toPath, statusCode: 410 } : { ...rule, toPath };
  }

  function rejected(result: Extract<CheckResult, { ok: false }>): ValidationError {
    return new ValidationError({ [result.field]: [result.reason] });
  }

  async function evaluateCsv(
    db: DbExecutor,
    source: string,
  ): Promise<ImportPreview & { rules: Checked[] }> {
    const { rows, errors } = parseRedirectCsv(source);
    const normalized = rows.map((row) => ({
      row,
      result: normalize({ from: row.from, to: row.to, code: Number(row.code), flatten: true }),
    }));
    const map = await redirectMap(db);
    const taken = await occupied(
      db,
      normalized.flatMap(({ result }) => (result.ok ? [result.rule.fromPath] : [])),
    );
    const rules: Checked[] = [];
    const preview = normalized.map(({ row, result }): ImportRow => {
      const checked = result.ok ? checkRule(result.rule, map, taken, true) : result;
      if (!checked.ok) {
        return {
          line: row.line,
          from: row.from,
          to: row.to === '' ? null : row.to,
          code: Number(row.code) || 0,
          problem: checked.reason,
          note: null,
        };
      }
      retargetInMap(map, checked.rule.fromPath, checked.rule.toPath);
      map.set(checked.rule.fromPath, checked.rule.toPath);
      rules.push(checked.rule);
      return {
        line: row.line,
        from: checked.rule.fromPath,
        to: checked.rule.toPath,
        code: checked.rule.statusCode,
        problem: null,
        note: checked.note,
      };
    });
    const final = new Map(rules.map((rule) => [rule.fromPath, settled(rule, map)]));
    return {
      rows: preview.map((row) => {
        const rule = row.problem === null ? final.get(row.from) : undefined;
        return rule === undefined ? row : { ...row, to: rule.toPath, code: rule.statusCode };
      }),
      errors,
      valid: rules.length,
      rules: [...final.values()],
    };
  }

  return {
    list: (query: RedirectListQuery): Promise<Page<RedirectRecord>> =>
      listRedirects(uow.read, query),

    find: async (id: string): Promise<RedirectRecord> => {
      const record = z.uuid().safeParse(id).success ? await findRedirect(uow.read, id) : undefined;
      if (record === undefined) throw new NotFoundError('Redirect');
      return record;
    },

    create: async (actor: Actor, input: RedirectInput): Promise<RedirectRecord> => {
      const normalized = normalize(input);
      if (!normalized.ok) throw rejected(normalized);
      return uow.mutate(actor, async (scope) => {
        await lockRedirects(scope.tx);
        const map = await redirectMap(scope.tx);
        const taken = await occupied(scope.tx, [normalized.rule.fromPath]);
        const checked = checkRule(normalized.rule, map, taken, input.flatten);
        if (!checked.ok) throw rejected(checked);
        const flattened = await flattenIncoming(scope.tx, [checked.rule], clock.now());
        const [record] = await insertRedirects(scope.tx, [
          { ...checked.rule, source: 'manual', createdBy: actor.id },
        ]);
        if (record === undefined) throw new Error('Penyisipan redirect tidak mengembalikan baris');
        scope.audit({
          action: 'redirect.create',
          entity: 'redirect',
          entityId: record.id,
          metadata: { ...checked.rule, flattened },
        });
        scope.invalidate(cacheTags.redirects);
        return record;
      });
    },

    update: async (
      actor: Actor,
      target: { id: string; version: number },
      input: RedirectInput,
    ): Promise<RedirectRecord> => {
      const normalized = normalize(input);
      if (!normalized.ok) throw rejected(normalized);
      return uow.mutate(actor, async (scope) => {
        await lockRedirects(scope.tx);
        const before = await findRedirect(scope.tx, target.id);
        if (before === undefined) throw new NotFoundError('Redirect');
        const map = await redirectMap(scope.tx);
        map.delete(before.fromPath);
        const taken = await occupied(scope.tx, [normalized.rule.fromPath]);
        const checked = checkRule(normalized.rule, map, taken, input.flatten);
        if (!checked.ok) throw rejected(checked);
        const record = await updateRedirect(
          scope.tx,
          target.id,
          target.version,
          checked.rule,
          clock.now(),
        );
        if (record === undefined) {
          throw new ConflictError('Redirect sudah diubah di tempat lain. Muat ulang halaman.');
        }
        const flattened = await flattenIncoming(scope.tx, [checked.rule], clock.now());
        scope.audit({
          action: 'redirect.update',
          entity: 'redirect',
          entityId: record.id,
          metadata: {
            diff: auditDiff(
              {
                fromPath: before.fromPath,
                toPath: before.toPath,
                statusCode: before.statusCode,
              },
              checked.rule,
            ),
            flattened,
          },
        });
        scope.invalidate(cacheTags.redirects);
        return record;
      });
    },

    remove: async (actor: Actor, ids: readonly string[]): Promise<number> => {
      if (ids.length === 0 || ids.length > MAX_BULK) {
        throw new ValidationError({ ids: [`Pilih 1 sampai ${MAX_BULK} redirect.`] });
      }
      return uow.mutate(actor, async (scope) => {
        const removed = await deleteRedirects(scope.tx, ids);
        if (removed.length === 0) throw new NotFoundError('Redirect');
        for (const record of removed) {
          scope.audit({
            action: 'redirect.delete',
            entity: 'redirect',
            entityId: record.id,
            metadata: { fromPath: record.fromPath, toPath: record.toPath },
          });
        }
        scope.invalidate(cacheTags.redirects);
        return removed.length;
      });
    },

    previewImport: async (source: string): Promise<ImportPreview> => {
      const { rows, errors, valid } = await evaluateCsv(uow.read, source);
      return { rows, errors, valid };
    },

    importCsv: async (actor: Actor, source: string): Promise<number> =>
      uow.mutate(actor, async (scope) => {
        await lockRedirects(scope.tx);
        const { rules, errors, rows } = await evaluateCsv(scope.tx, source);
        if (errors.length > 0) throw new ValidationError({ csv: errors });
        if (rules.length === 0) {
          throw new ValidationError({
            csv: [`Tidak ada baris sah dari ${rows.length} baris (maks ${MAX_CSV_ROWS}).`],
          });
        }
        const flattened = await flattenIncoming(scope.tx, rules, clock.now());
        const inserted = await insertRedirects(
          scope.tx,
          rules.map((rule) => ({ ...rule, source: 'import', createdBy: actor.id })),
        );
        scope.audit({
          action: 'redirect.import',
          entity: 'redirect',
          metadata: {
            inserted: inserted.length,
            skipped: rows.length - inserted.length,
            flattened,
          },
        });
        scope.invalidate(cacheTags.redirects);
        return inserted.length;
      }),
  };
}
