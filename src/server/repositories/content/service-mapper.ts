import { and, asc, eq, inArray, isNull, sql } from 'drizzle-orm';
import type { PackageInput, ServiceInput } from '@/features/services/schemas';
import { servicePackages, services } from '@/server/db/schema';
import type { WriteTx } from '@/server/db/types';
import { firstRow, pickSeo, readDoc, type ContentMapper } from './mapping';

type PackageRow = typeof servicePackages.$inferSelect;

function toPackageInput(row: PackageRow): PackageInput {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    audience: row.audience,
    outcome: row.outcome,
    features: row.features ?? row.includes.map((text) => ({ text, included: true })),
    durationText: row.durationText,
    revisionCount: row.revisionCount,
    isFeatured: row.isFeatured,
    priceMinIdr: row.priceMinIdr,
    priceMaxIdr: row.priceMaxIdr,
    priceUnit: row.priceUnit,
    priceOnRequest: row.priceOnRequest,
    active: row.status === 'published',
  };
}

function toPackageValues(item: PackageInput, index: number) {
  return {
    slug: item.slug,
    name: item.name,
    audience: item.audience,
    outcome: item.outcome,
    features: item.features,
    includes: item.features
      .filter((feature) => feature.included)
      .slice(0, 6)
      .map((feature) => feature.text),
    durationText: item.durationText,
    revisionCount: item.revisionCount,
    isFeatured: item.isFeatured,
    priceMinIdr: item.priceMinIdr,
    priceMaxIdr: item.priceMaxIdr,
    priceUnit: item.priceUnit,
    priceOnRequest: item.priceOnRequest,
    sortOrder: index + 1,
    status: item.active ? ('published' as const) : ('draft' as const),
  };
}

async function reconcilePackages(
  tx: WriteTx,
  serviceId: string,
  items: readonly PackageInput[],
  now: Date,
): Promise<void> {
  const existing = await tx
    .select({ id: servicePackages.id })
    .from(servicePackages)
    .where(eq(servicePackages.serviceId, serviceId));
  const known = new Set(existing.map((row) => row.id));
  if (known.size > 0) {
    await tx
      .update(servicePackages)
      .set({
        deletedAt: sql`coalesce(${servicePackages.deletedAt}, ${now.toISOString()}::timestamptz)`,
        isFeatured: false,
      })
      .where(inArray(servicePackages.id, [...known]));
  }
  for (const [index, item] of items.entries()) {
    const values = toPackageValues(item, index);
    if (item.id !== null && known.has(item.id)) {
      await tx
        .update(servicePackages)
        .set({
          ...values,
          deletedAt: null,
          updatedAt: now,
          version: sql`${servicePackages.version} + 1`,
        })
        .where(eq(servicePackages.id, item.id));
    } else {
      await tx.insert(servicePackages).values({ ...values, serviceId });
    }
  }
}

function toValues(input: ServiceInput) {
  return {
    name: input.name,
    headline: input.headline,
    slug: input.slug,
    category: input.category,
    summary: input.summary,
    bodyJson: input.body,
    sortOrder: input.sortOrder,
    ...pickSeo(input),
  };
}

export const serviceMapper: ContentMapper<ServiceInput> = {
  load: async (db, id) => {
    const rows = await db.select().from(services).where(eq(services.id, id)).limit(1);
    const row = rows[0];
    if (row === undefined) return undefined;
    const packages = await db
      .select()
      .from(servicePackages)
      .where(and(eq(servicePackages.serviceId, id), isNull(servicePackages.deletedAt)))
      .orderBy(asc(servicePackages.sortOrder), asc(servicePackages.createdAt));
    return {
      name: row.name,
      headline: row.headline,
      slug: row.slug,
      category: row.category,
      summary: row.summary,
      body: readDoc(row.bodyJson, 'full'),
      sortOrder: row.sortOrder,
      packages: packages.map(toPackageInput),
      ...pickSeo(row),
    };
  },
  insert: async (tx, input, state, now) => {
    const { id } = firstRow(
      await tx
        .insert(services)
        .values({ ...toValues(input), ...state })
        .returning({ id: services.id }),
    );
    await reconcilePackages(tx, id, input.packages, now);
    return id;
  },
  update: async (tx, id, input, state, now) => {
    await tx
      .update(services)
      .set({
        ...toValues(input),
        ...state,
        updatedAt: now,
        version: sql`${services.version} + 1`,
      })
      .where(eq(services.id, id));
    await reconcilePackages(tx, id, input.packages, now);
  },
};
