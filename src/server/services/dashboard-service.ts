import { blockingIssues } from '@/features/content/issues';
import { contentEntities, type ContentEntity } from '@/lib/routes';
import type { Clock } from '@/server/clock';
import type { Database } from '@/server/db/database';
import {
  countByStatus,
  draftsAcross,
  recentEdits,
  searchContent,
  upcomingSchedule,
  type TaggedMeta,
} from '@/server/repositories/content/lifecycle';
import type { ContentService } from '@/server/services/content/content-service';

const LIST_LIMIT = 6;
const READY_LIMIT = 8;

export function createDashboardService(deps: {
  db: Database;
  clock: Clock;
  content: ContentService;
}) {
  const { db, clock, content } = deps;

  return {
    overview: async () => {
      const [counts, upcoming, recent] = await Promise.all([
        countByStatus(db),
        upcomingSchedule(db, clock.now(), LIST_LIMIT),
        recentEdits(db, LIST_LIMIT),
      ]);
      const totals = { draft: 0, scheduled: 0, published: 0 };
      for (const entity of contentEntities) {
        totals.draft += counts[entity].draft;
        totals.scheduled += counts[entity].scheduled;
        totals.published += counts[entity].published;
      }
      return { counts, totals, upcoming, recent };
    },

    readyToPublish: async (): Promise<{ meta: TaggedMeta; blockers: number }[]> => {
      const drafts = await draftsAcross(db, READY_LIMIT);
      return Promise.all(
        drafts.map(async (meta) => {
          const { issues } = await content.detail(meta.entity, meta.id);
          return { meta, blockers: blockingIssues(issues).length };
        }),
      );
    },

    search: (term: string, limit = 20): Promise<TaggedMeta[]> =>
      term.trim() === '' ? Promise.resolve([]) : searchContent(db, term.trim(), limit),

    linkTargets: async (term: string): Promise<TaggedMeta[]> =>
      searchContent(
        db,
        term.trim(),
        20,
        ['service', 'project', 'article'] satisfies ContentEntity[],
        clock.now(),
      ),
  };
}

export type DashboardService = ReturnType<typeof createDashboardService>;
