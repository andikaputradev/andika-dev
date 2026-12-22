import type { ContentStatus } from '@/features/content/entities';
import type { ContentInputs } from '@/features/content/inputs';
import type { PublishIssue } from '@/features/content/issues';
import type { ContentEntity } from '@/lib/routes';

export const CONFIRM_WORD = 'HAPUS';

interface RevisionEntry {
  id: string;
  version: number;
  createdAt: Date;
}

export interface ContentRecord<Entity extends ContentEntity = ContentEntity> {
  id: string;
  version: number;
  status: ContentStatus;
  publishedAt: Date | null;
  deletedAt: Date | null;
  updatedAt: Date;
  input: ContentInputs[Entity];
  issues: PublishIssue[];
  revisions: RevisionEntry[];
}

interface DetailLike<Entity extends ContentEntity> {
  meta: Pick<
    ContentRecord,
    'id' | 'version' | 'status' | 'publishedAt' | 'deletedAt' | 'updatedAt'
  >;
  input: ContentInputs[Entity];
  issues: PublishIssue[];
  revisions: RevisionEntry[];
}

export function toRecord<Entity extends ContentEntity>(
  detail: DetailLike<Entity>,
): ContentRecord<Entity> {
  const { id, version, status, publishedAt, deletedAt, updatedAt } = detail.meta;
  return {
    id,
    version,
    status,
    publishedAt,
    deletedAt,
    updatedAt,
    input: detail.input,
    issues: detail.issues,
    revisions: detail.revisions.map((item) => ({
      id: item.id,
      version: item.version,
      createdAt: item.createdAt,
    })),
  };
}
