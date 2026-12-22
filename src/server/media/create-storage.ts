import 'server-only';
import type { Clock } from '@/server/clock';
import type { AppConfig } from '@/server/config';
import type { MediaStorage } from '@/server/ports/media-storage';
import { createCloudinaryStorage } from './cloudinary-storage';
import { createFakeStorage, type FakeMediaStorage } from './fake-storage';

export function createMediaStorage(
  config: Pick<AppConfig, 'media' | 'deployed'>,
  clock: Clock,
): MediaStorage {
  const { driver, ...credentials } = config.media;
  return driver === 'fake'
    ? createFakeStorage(credentials, clock, { deployed: config.deployed })
    : createCloudinaryStorage(credentials, clock);
}

export function asFakeStorage(storage: MediaStorage): FakeMediaStorage | undefined {
  return storage.driver === 'fake' ? (storage as FakeMediaStorage) : undefined;
}
