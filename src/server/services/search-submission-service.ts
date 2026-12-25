import type { SitemapEntryDto } from '@/features/content/dto';
import { parseDetailPath } from '@/lib/routes';
import type { Clock } from '@/server/clock';
import type { Database } from '@/server/db/database';
import type { AppLogger } from '@/server/logging/logger';
import type { SearchNotifier } from '@/server/ports/search-notifier';
import { visibleBySlug } from '@/server/repositories/content/lifecycle';
import {
  forgetSubmissions,
  recordSubmissions,
  submittedPages,
} from '@/server/repositories/search-submission-repository';

const MAX_URLS_PER_SUBMISSION = 10_000;

interface SearchSubmissionDeps {
  db: Database;
  clock: Clock;
  logger: AppLogger;
  notifier: SearchNotifier;
  siteUrl: string;
  sitemap: () => Promise<SitemapEntryDto[]>;
}

type Change = { path: string; lastModified: Date | null } | { path: string; removed: true };

class SearchNotificationError extends Error {
  constructor(reason: string) {
    super(`Pemberitahuan mesin pencari ditolak (${reason})`);
    this.name = 'SearchNotificationError';
  }
}

export function createSearchSubmissionService(deps: SearchSubmissionDeps) {
  const { db, clock, logger, notifier, siteUrl, sitemap } = deps;

  async function isGone(path: string): Promise<boolean> {
    const target = parseDetailPath(path);
    return (
      target !== undefined &&
      (await visibleBySlug(db, target.entity, target.slug, clock.now())) === undefined
    );
  }

  return {
    submitChanges: async (): Promise<Record<string, unknown>> => {
      if (!notifier.active) return { active: false };
      const [entries, known] = await Promise.all([sitemap(), submittedPages(db)]);
      const listed = new Set(entries.map(({ path }) => path));
      const changed = entries
        .map(({ path, lastModified }) => ({
          path,
          lastModified: lastModified === undefined ? null : new Date(lastModified),
        }))
        .filter(
          ({ path, lastModified }) =>
            !known.has(path) || known.get(path)?.getTime() !== lastModified?.getTime(),
        );
      const absent = [...known.keys()].filter((path) => !listed.has(path));
      const gone = new Set<string>();
      for (const path of absent) if (await isGone(path)) gone.add(path);
      await forgetSubmissions(
        db,
        absent.filter((path) => !gone.has(path)),
      );
      const changes: Change[] = [
        ...changed,
        ...[...gone].map((path) => ({ path, removed: true as const })),
      ];
      for (let start = 0; start < changes.length; start += MAX_URLS_PER_SUBMISSION) {
        const batch = changes.slice(start, start + MAX_URLS_PER_SUBMISSION);
        const result = await notifier.notify(
          batch.map(({ path }) => new URL(path, siteUrl).toString()),
        );
        if (!result.ok) {
          logger.warn(
            { reason: result.reason, retryable: result.retryable, urls: batch.length },
            'Pemberitahuan mesin pencari belum diterima',
          );
          throw new SearchNotificationError(result.reason);
        }
        const submittedAt = clock.now();
        await recordSubmissions(
          db,
          batch.flatMap((change) => ('removed' in change ? [] : [{ ...change, submittedAt }])),
        );
        await forgetSubmissions(
          db,
          batch.flatMap((change) => ('removed' in change ? [change.path] : [])),
        );
      }
      return { active: true, updated: changed.length, removed: gone.size };
    },
  };
}

export type SearchSubmissionService = ReturnType<typeof createSearchSubmissionService>;
