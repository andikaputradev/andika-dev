import type { CategoryInput } from '@/features/articles/schemas';
import { cacheTags } from '@/lib/routes';
import { slugify } from '@/lib/slug';
import type { Actor } from '@/server/actor';
import type { Clock } from '@/server/clock';
import { getPgErrorCode, isUniqueViolation } from '@/server/db/pg-errors';
import { ConflictError, ValidationError } from '@/server/errors';
import {
  deleteTerm,
  insertCategory,
  insertTag,
  listCategories,
  listTags,
  updateCategory,
  updateTag,
} from '@/server/repositories/taxonomy-repository';
import type { UnitOfWork } from '@/server/unit-of-work';

export interface TermTarget {
  id: string;
  version: number;
}

const STALE = 'Data sudah diubah di tempat lain. Muat ulang halaman.';

async function mapUnique<T>(field: string, work: () => Promise<T>): Promise<T> {
  try {
    return await work();
  } catch (error) {
    if (isUniqueViolation(error)) {
      throw new ValidationError({ [field]: ['Nama atau slug sudah dipakai.'] }, { cause: error });
    }
    throw error;
  }
}

export function createTaxonomyService({ uow, clock }: { uow: UnitOfWork; clock: Clock }) {
  function tagValues(name: string) {
    const slug = slugify(name);
    if (slug === '') throw new ValidationError({ name: ['Nama harus memuat huruf atau angka.'] });
    return { name, slug };
  }

  return {
    categories: () => listCategories(uow.read),
    tags: () => listTags(uow.read),

    saveCategory: (actor: Actor, target: TermTarget | null, input: CategoryInput) =>
      mapUnique('slug', () =>
        uow.mutate(actor, async (scope) => {
          let id = target?.id ?? '';
          if (target === null) {
            id = await insertCategory(scope.tx, input);
          } else if (
            !(await updateCategory(scope.tx, target.id, target.version, input, clock.now()))
          ) {
            throw new ConflictError(STALE);
          }
          scope.audit({
            action: target === null ? 'category.create' : 'category.update',
            entity: 'category',
            entityId: id,
            metadata: { slug: input.slug },
          });
          scope.invalidate(cacheTags.taxonomy, cacheTags.entity('article'));
          return { id };
        }),
      ),

    saveTag: (actor: Actor, target: TermTarget | null, name: string) =>
      mapUnique('name', () =>
        uow.mutate(actor, async (scope) => {
          const values = tagValues(name);
          let id = target?.id ?? '';
          if (target === null) {
            id = await insertTag(scope.tx, values);
          } else if (!(await updateTag(scope.tx, target.id, target.version, values, clock.now()))) {
            throw new ConflictError(STALE);
          }
          scope.audit({
            action: target === null ? 'tag.create' : 'tag.update',
            entity: 'tag',
            entityId: id,
            metadata: { slug: values.slug },
          });
          scope.invalidate(cacheTags.taxonomy, cacheTags.entity('article'));
          return { id };
        }),
      ),

    remove: async (actor: Actor, kind: 'category' | 'tag', target: TermTarget): Promise<void> => {
      try {
        await uow.mutate(actor, async (scope) => {
          if (!(await deleteTerm(scope.tx, kind, target.id, target.version))) {
            throw new ConflictError(STALE);
          }
          scope.audit({ action: `${kind}.delete`, entity: kind, entityId: target.id });
          scope.invalidate(cacheTags.taxonomy);
        });
      } catch (error) {
        if (getPgErrorCode(error) === '23503') {
          throw new ConflictError(
            `${kind === 'category' ? 'Kategori' : 'Tag'} masih dipakai artikel. Lepaskan dahulu dari artikel.`,
            { cause: error },
          );
        }
        throw error;
      }
    },
  };
}

export type TaxonomyService = ReturnType<typeof createTaxonomyService>;
