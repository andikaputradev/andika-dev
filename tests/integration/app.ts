import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { Actor } from '../../src/server/actor';
import { createAuth } from '../../src/server/auth/auth';
import type { Clock } from '../../src/server/clock';
import type { AppConfig } from '../../src/server/config';
import { createContainer } from '../../src/server/container';
import type { Integrations } from '../../src/server/ports/integrations';
import type { DatabaseHandle } from '../../src/server/db/database';
import { createLogger } from '../../src/server/logging/logger';
import { createFakeStorage, type FakeMediaStorage } from '../../src/server/media/fake-storage';
import { createFakeIntegrations } from './fake-integrations';

export const testConfig: AppConfig = {
  authSecret: 'uji-integrasi-rahasia-auth-0123456789',
  authBaseUrl: 'http://localhost:3000',
  siteUrl: 'https://andikadev.test',
  siteStage: 'coming-soon',
  indexing: false,
  indexNowKey: null,
  deployed: false,
  previewTokenSecret: 'uji-integrasi-rahasia-pratinjau-01234',
  cronSecret: 'uji-integrasi-rahasia-cron-0123456789',
  ipHashSecret: 'uji-integrasi-rahasia-alamat-01234567',
  analyticsMode: 'first-party',
  turnstile: { siteKey: '1x00000000000000000000AA', secretKey: 'uji-integrasi-turnstile' },
  leadEmail: null,
  leadTelegram: null,
  media: {
    driver: 'fake',
    namespace: { root: 'andikadev', env: 'local' },
    cloudName: 'fake-local',
    apiKey: '000000000000',
    apiSecret: 'uji-integrasi-api-secret',
    videoEnabled: false,
    uploadsEnabled: true,
  },
};

class TestClock implements Clock {
  private current: Date;

  constructor(start: string) {
    this.current = new Date(start);
  }

  now = (): Date => new Date(this.current);

  set(value: string): void {
    this.current = new Date(value);
  }

  advance(milliseconds: number): void {
    this.current = new Date(this.current.getTime() + milliseconds);
  }
}

export const owner: Actor = {
  id: 'pemilik-uji',
  sessionId: 'sesi-uji',
  kind: 'owner',
  ipHash: null,
};

export function createTestApp(
  handle: DatabaseHandle,
  options: {
    start?: string;
    mediaDirectory?: string;
    uploadsEnabled?: boolean;
    siteStage?: AppConfig['siteStage'];
    wrapStorage?: (storage: FakeMediaStorage) => FakeMediaStorage;
    integrations?: Partial<Integrations>;
  } = {},
) {
  const clock = new TestClock(options.start ?? '2026-12-01T03:00:00.000Z');
  const tags: string[] = [];
  const base = createFakeStorage(testConfig.media, clock, {
    deployed: false,
    directory: options.mediaDirectory ?? mkdtempSync(join(tmpdir(), 'andikadev-uji-')),
  });
  const storage = options.wrapStorage?.(base) ?? base;
  const fakes = createFakeIntegrations();
  const container = createContainer({
    config: {
      ...testConfig,
      siteStage: options.siteStage ?? testConfig.siteStage,
      media: { ...testConfig.media, uploadsEnabled: options.uploadsEnabled ?? true },
    },
    db: handle.db,
    auth: createAuth({
      db: handle.db,
      secret: testConfig.authSecret,
      baseUrl: testConfig.authBaseUrl,
    }),
    clock,
    logger: createLogger({ level: 'silent' }),
    cache: { invalidate: (names) => tags.push(...names) },
    storage,
    integrations: { ...fakes.integrations, ...options.integrations },
  });
  return { clock, tags, storage, fakes, container, services: container.services };
}

export type TestApp = ReturnType<typeof createTestApp>;

function crc32(bytes: Buffer): number {
  let crc = 0xffffffff;
  for (const byte of bytes) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit += 1) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

export function pngHeader(width: number, height: number): Buffer {
  const body = Buffer.alloc(17);
  body.write('IHDR', 0, 'latin1');
  body.writeUInt32BE(width, 4);
  body.writeUInt32BE(height, 8);
  body.set([8, 2, 0, 0, 0], 12);
  const length = Buffer.alloc(4);
  length.writeUInt32BE(13);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    length,
    body,
    crc,
  ]);
}

export async function uploadImage(
  app: TestApp,
  options: {
    name?: string;
    alt?: string | null;
    width?: number;
    height?: number;
    file?: Buffer;
  } = {},
) {
  const file = options.file ?? pngHeader(options.width ?? 1600, options.height ?? 900);
  const ticket = await app.services.media.createUploadIntent(owner, {
    kind: 'image',
    entity: 'umum',
    fileName: options.name ?? 'gambar.png',
    bytes: file.length,
    format: 'png',
  });
  const upload = await app.storage.acceptUpload({
    params: ticket.params,
    apiKey: ticket.apiKey,
    signature: ticket.signature,
    file,
  });
  if (!upload.ok) throw new Error(upload.message);
  const alt = options.alt === undefined ? 'Tangkapan layar halaman contoh' : options.alt;
  return app.services.media.register(owner, {
    intentId: ticket.intentId,
    publicId: ticket.publicId,
    altText: alt,
    isDecorative: alt === null,
    caption: null,
    credit: null,
  });
}
