import type { ContentEntity } from '@/lib/routes';

const PREFIX = 'andikadev:cadangan:';
const MAX_AGE_MS = 7 * 86_400_000;

export interface DraftBackup {
  savedAt: number;
  version: number | null;
  input: unknown;
}

function keyFor(entity: ContentEntity, id: string | null): string {
  return `${PREFIX}${entity}:${id ?? 'baru'}`;
}

export function readDraftBackup(entity: ContentEntity, id: string | null): DraftBackup | null {
  try {
    const stored = localStorage.getItem(keyFor(entity, id));
    if (stored === null) return null;
    const backup = JSON.parse(stored) as Partial<DraftBackup>;
    if (typeof backup.savedAt !== 'number' || typeof backup.input !== 'object') return null;
    if (Date.now() - backup.savedAt > MAX_AGE_MS) return null;
    return { savedAt: backup.savedAt, version: backup.version ?? null, input: backup.input };
  } catch {
    return null;
  }
}

export function writeDraftBackup(
  entity: ContentEntity,
  id: string | null,
  backup: DraftBackup,
): boolean {
  try {
    localStorage.setItem(keyFor(entity, id), JSON.stringify(backup));
    return true;
  } catch {
    return false;
  }
}

export function dropDraftBackup(entity: ContentEntity, id: string | null): void {
  try {
    localStorage.removeItem(keyFor(entity, id));
  } catch {
    return;
  }
}

export function clearDraftBackups(): void {
  try {
    for (const key of Object.keys(localStorage)) {
      if (key.startsWith(PREFIX)) localStorage.removeItem(key);
    }
  } catch {
    return;
  }
}
