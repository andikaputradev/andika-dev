import { asc, eq, sql } from 'drizzle-orm';
import type { ProjectInput } from '@/features/projects/schemas';
import { portfolioGallery, portfolioProjects } from '@/server/db/schema';
import type { WriteTx } from '@/server/db/types';
import { firstRow, fromDateOnly, pickSeo, toDateOnly, type ContentMapper } from './mapping';

function toValues(input: ProjectInput) {
  return {
    title: input.title,
    slug: input.slug,
    categoryLabel: input.categoryLabel,
    serviceCategory: input.serviceCategory,
    summary: input.summary,
    problem: input.problem,
    solution: input.solution,
    results: input.results,
    techStack: input.techStack,
    sourceUrl: input.sourceUrl,
    liveUrl: input.liveUrl,
    serviceId: input.serviceId,
    coverMediaId: input.coverMediaId,
    clientName: input.clientName,
    clientDisplayConsent: input.clientDisplayConsent,
    clientConsentAt: fromDateOnly(input.clientConsentDate),
    clientConsentNote: input.clientConsentNote,
    ownershipType: input.ownershipType,
    publicationPermission: input.publicationPermission,
    permissionRecordedAt: fromDateOnly(input.permissionDate),
    permissionNote: input.permissionNote,
    sortOrder: input.sortOrder,
    ...pickSeo(input),
  };
}

async function replaceGallery(
  tx: WriteTx,
  projectId: string,
  gallery: readonly string[],
): Promise<void> {
  await tx.delete(portfolioGallery).where(eq(portfolioGallery.projectId, projectId));
  if (gallery.length > 0) {
    await tx
      .insert(portfolioGallery)
      .values(gallery.map((mediaId, index) => ({ projectId, mediaId, sortOrder: index + 1 })));
  }
}

export const projectMapper: ContentMapper<ProjectInput> = {
  load: async (db, id) => {
    const rows = await db
      .select()
      .from(portfolioProjects)
      .where(eq(portfolioProjects.id, id))
      .limit(1);
    const row = rows[0];
    if (row === undefined) return undefined;
    const gallery = await db
      .select({ mediaId: portfolioGallery.mediaId })
      .from(portfolioGallery)
      .where(eq(portfolioGallery.projectId, id))
      .orderBy(asc(portfolioGallery.sortOrder));
    return {
      title: row.title,
      slug: row.slug,
      categoryLabel: row.categoryLabel,
      serviceCategory: row.serviceCategory,
      summary: row.summary,
      problem: row.problem,
      solution: row.solution,
      results: row.results,
      techStack: row.techStack,
      sourceUrl: row.sourceUrl,
      liveUrl: row.liveUrl,
      serviceId: row.serviceId,
      coverMediaId: row.coverMediaId,
      gallery: gallery.map((item) => item.mediaId),
      clientName: row.clientName,
      clientDisplayConsent: row.clientDisplayConsent,
      clientConsentDate: toDateOnly(row.clientConsentAt),
      clientConsentNote: row.clientConsentNote,
      ownershipType: row.ownershipType,
      publicationPermission: row.publicationPermission,
      permissionDate: toDateOnly(row.permissionRecordedAt),
      permissionNote: row.permissionNote,
      sortOrder: row.sortOrder,
      ...pickSeo(row),
    };
  },
  insert: async (tx, input, state) => {
    const { id } = firstRow(
      await tx
        .insert(portfolioProjects)
        .values({ ...toValues(input), ...state })
        .returning({ id: portfolioProjects.id }),
    );
    await replaceGallery(tx, id, input.gallery);
    return id;
  },
  update: async (tx, id, input, state, now) => {
    await tx
      .update(portfolioProjects)
      .set({
        ...toValues(input),
        ...state,
        updatedAt: now,
        version: sql`${portfolioProjects.version} + 1`,
      })
      .where(eq(portfolioProjects.id, id));
    await replaceGallery(tx, id, input.gallery);
  },
};
