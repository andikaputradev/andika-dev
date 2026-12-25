import 'server-only';
import { count, inArray, isNull } from 'drizzle-orm';
import type { Database } from '@/server/db/database';
import {
  faqs,
  pages,
  portfolioProjects,
  products,
  servicePackages,
  services,
  siteSettings,
} from '@/server/db/schema';
import {
  faqSeeds,
  packageSeeds,
  portfolioSeeds,
  productSeeds,
  serviceSeeds,
  settingSeeds,
} from './data';
import { pageSeeds } from './page-content';

export interface SeedSummary {
  services: number;
  packages: number;
  faqs: number;
  portfolioProjects: number;
  products: number;
  pages: number;
  settings: number;
}

export async function runSeed(db: Database): Promise<SeedSummary> {
  await db.transaction(async (tx) => {
    const existingServices = await tx
      .select({ id: services.id, slug: services.slug })
      .from(services)
      .where(isNull(services.deletedAt));
    const knownServiceSlugs = new Set(existingServices.map((row) => row.slug));
    const missingServices = serviceSeeds.filter((seed) => !knownServiceSlugs.has(seed.slug));
    if (missingServices.length > 0) {
      await tx.insert(services).values(
        missingServices.map((seed) => ({
          ...seed,
          publishedAt: seed.status === 'published' ? new Date() : null,
        })),
      );
    }

    const allServices = await tx
      .select({ id: services.id, slug: services.slug })
      .from(services)
      .where(isNull(services.deletedAt));
    const serviceIdBySlug = new Map(allServices.map((row) => [row.slug, row.id]));

    const existingPackages = await tx
      .select({ serviceId: servicePackages.serviceId, slug: servicePackages.slug })
      .from(servicePackages)
      .where(isNull(servicePackages.deletedAt));
    const knownPackageKeys = new Set(existingPackages.map((row) => `${row.serviceId}:${row.slug}`));
    const missingPackages = packageSeeds.flatMap(({ serviceSlug, ...values }) => {
      const serviceId = serviceIdBySlug.get(serviceSlug);
      if (serviceId === undefined) {
        throw new Error(`Layanan seed tidak ditemukan: ${serviceSlug}`);
      }
      return knownPackageKeys.has(`${serviceId}:${values.slug}`)
        ? []
        : [
            {
              ...values,
              serviceId,
              features: (values.includes ?? []).map((text) => ({ text, included: true })),
            },
          ];
    });
    if (missingPackages.length > 0) {
      await tx.insert(servicePackages).values(missingPackages);
    }

    const faqSlugs = faqSeeds.map((seed) => seed.slug);
    const existingFaqs = await tx
      .select({ slug: faqs.slug })
      .from(faqs)
      .where(inArray(faqs.slug, faqSlugs));
    const knownFaqSlugs = new Set(existingFaqs.map((row) => row.slug));
    const missingFaqs = faqSeeds.filter((seed) => !knownFaqSlugs.has(seed.slug));
    if (missingFaqs.length > 0) {
      await tx.insert(faqs).values(
        missingFaqs.map(({ serviceSlug, ...seed }) => ({
          ...seed,
          serviceId: serviceSlug === undefined ? null : (serviceIdBySlug.get(serviceSlug) ?? null),
          publishedAt: new Date(),
        })),
      );
    }

    const existingProjects = await tx
      .select({ slug: portfolioProjects.slug })
      .from(portfolioProjects)
      .where(
        inArray(
          portfolioProjects.slug,
          portfolioSeeds.map((seed) => seed.slug),
        ),
      );
    const knownProjectSlugs = new Set(existingProjects.map((row) => row.slug));
    const missingProjects = portfolioSeeds.filter((seed) => !knownProjectSlugs.has(seed.slug));
    if (missingProjects.length > 0) {
      await tx.insert(portfolioProjects).values(missingProjects);
    }

    const existingProducts = await tx
      .select({ slug: products.slug })
      .from(products)
      .where(
        inArray(
          products.slug,
          productSeeds.map((seed) => seed.slug),
        ),
      );
    const knownProductSlugs = new Set(existingProducts.map((row) => row.slug));
    const missingProducts = productSeeds.filter((seed) => !knownProductSlugs.has(seed.slug));
    if (missingProducts.length > 0) {
      await tx.insert(products).values(missingProducts);
    }

    const existingPages = await tx
      .select({ slug: pages.slug })
      .from(pages)
      .where(
        inArray(
          pages.slug,
          pageSeeds.map((seed) => seed.slug),
        ),
      );
    const knownPageSlugs = new Set(existingPages.map((row) => row.slug));
    const missingPages = pageSeeds.filter((seed) => !knownPageSlugs.has(seed.slug));
    if (missingPages.length > 0) {
      await tx.insert(pages).values(missingPages);
    }

    await tx
      .insert(siteSettings)
      .values(settingSeeds.map((seed) => ({ key: seed.key, value: seed.value })))
      .onConflictDoNothing({ target: siteSettings.key });
  });

  const [
    serviceCount,
    packageCount,
    faqCount,
    projectCount,
    productCount,
    pageCount,
    settingCount,
  ] = await Promise.all([
    db.select({ total: count() }).from(services),
    db.select({ total: count() }).from(servicePackages),
    db.select({ total: count() }).from(faqs),
    db.select({ total: count() }).from(portfolioProjects),
    db.select({ total: count() }).from(products),
    db.select({ total: count() }).from(pages),
    db.select({ total: count() }).from(siteSettings),
  ]);
  return {
    services: serviceCount[0]?.total ?? 0,
    packages: packageCount[0]?.total ?? 0,
    faqs: faqCount[0]?.total ?? 0,
    portfolioProjects: projectCount[0]?.total ?? 0,
    products: productCount[0]?.total ?? 0,
    pages: pageCount[0]?.total ?? 0,
    settings: settingCount[0]?.total ?? 0,
  };
}
