import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { siteStages } from './env.schema';
import { isDesignGalleryEnabled } from './stage';

const vercelEnvs = [undefined, 'development', 'preview', 'production'] as const;

describe('isDesignGalleryEnabled', () => {
  it('hanya aktif pada tahap preview di luar produksi', () => {
    expect(isDesignGalleryEnabled({ SITE_STAGE: 'preview', VERCEL_ENV: undefined })).toBe(true);
    expect(isDesignGalleryEnabled({ SITE_STAGE: 'preview', VERCEL_ENV: 'preview' })).toBe(true);
    expect(isDesignGalleryEnabled({ SITE_STAGE: 'preview', VERCEL_ENV: 'development' })).toBe(true);
    expect(isDesignGalleryEnabled({ SITE_STAGE: 'preview', VERCEL_ENV: 'production' })).toBe(false);
    expect(isDesignGalleryEnabled({ SITE_STAGE: 'coming-soon', VERCEL_ENV: undefined })).toBe(
      false,
    );
    expect(isDesignGalleryEnabled({ SITE_STAGE: 'live', VERCEL_ENV: 'production' })).toBe(false);
  });

  it('tidak pernah aktif pada produksi untuk kombinasi apa pun', () => {
    fc.assert(
      fc.property(fc.constantFrom(...siteStages), (stage) => {
        expect(isDesignGalleryEnabled({ SITE_STAGE: stage, VERCEL_ENV: 'production' })).toBe(false);
      }),
    );
  });

  it('aktif tepat bila tahap preview dan lingkungan bukan produksi', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(...siteStages),
        fc.constantFrom(...vercelEnvs),
        (stage, vercelEnv) => {
          const expected = stage === 'preview' && vercelEnv !== 'production';
          expect(isDesignGalleryEnabled({ SITE_STAGE: stage, VERCEL_ENV: vercelEnv })).toBe(
            expected,
          );
        },
      ),
    );
  });

  it('menutup bila tahap tidak terdefinisi (validasi dilewati)', () => {
    const tanpaTahap = { VERCEL_ENV: undefined } as unknown as Parameters<
      typeof isDesignGalleryEnabled
    >[0];
    expect(isDesignGalleryEnabled(tanpaTahap)).toBe(false);
  });
});
