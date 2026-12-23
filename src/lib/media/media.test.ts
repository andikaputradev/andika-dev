import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { deliveryUrl, loaderUrl, nearestWidth } from './delivery';
import { mediaEnvironment } from './environment';
import { FAKE_CLOUD_NAME } from './fake-cloud';
import {
  acceptAttribute,
  allowedFormats,
  describeMime,
  mediaLimits,
  mediaViolations,
} from './limits';
import {
  assertPublicIdInEnv,
  buildPublicId,
  cleanDisplayName,
  ForeignMediaError,
  isPublicIdInEnv,
  mediaEntities,
  type MediaNamespace,
} from './public-id';
import {
  aspectRatios,
  deliveryWidths,
  heightFor,
  namedTransformations,
  type ImageShape,
} from './transformations';

const environments = ['production', 'staging', 'local'] as const;
const namespace = fc.record({
  root: fc.constantFrom('andikadev', 'andikadev-uji'),
  env: fc.constantFrom(...environments),
});
const suffix = fc.stringMatching(/^[A-Za-z0-9_-]{6}$/);
const shapes: ImageShape[] = [...(Object.keys(aspectRatios) as ImageShape[]), 'fit'];

describe('public_id', () => {
  it('selalu berada pada lingkungan pembuatnya dan tidak pada lingkungan lain', () => {
    fc.assert(
      fc.property(
        namespace,
        fc.constantFrom(...mediaEntities),
        fc.string({ unit: 'grapheme' }),
        suffix,
        (owner, entity, fileName, tail) => {
          const publicId = buildPublicId(owner, entity, fileName, tail);
          expect(publicId.length).toBeLessThanOrEqual(255);
          expect(isPublicIdInEnv(publicId, owner)).toBe(true);
          for (const env of environments) {
            if (env !== owner.env) expect(isPublicIdInEnv(publicId, { ...owner, env })).toBe(false);
          }
        },
      ),
    );
  });

  it.each([
    'andikadev/production/umum/a',
    'andikadev/localx/umum/a',
    'andikadev/local/a',
    'andikadev/local/../production/a',
    'andikadev/local/umum/',
    'andikadev/local//a',
    'x/andikadev/local/umum/a',
    '',
  ])('menolak %j', (publicId) => {
    const local: MediaNamespace = { root: 'andikadev', env: 'local' };
    expect(() => {
      assertPublicIdInEnv(publicId, local);
    }).toThrow(ForeignMediaError);
  });

  it('memetakan lingkungan Vercel', () => {
    expect([undefined, 'development', 'preview', 'production'].map(mediaEnvironment)).toEqual([
      'local',
      'local',
      'staging',
      'production',
    ]);
  });

  it('membersihkan nama tampilan', () => {
    expect(cleanDisplayName('Foto "Kantor" <b>&baru\u0000.JPG')).toBe('Foto Kantor b baru');
    expect(cleanDisplayName('.png')).toBe('Media tanpa nama');
  });
});

describe('pengiriman', () => {
  it('hanya menghasilkan transformasi bernama yang terdaftar', () => {
    const names = new Set<string>(namedTransformations.map((item) => item.name));
    fc.assert(
      fc.property(
        fc.constantFrom(...shapes),
        fc.integer({ min: 1, max: 8000 }),
        namespace,
        suffix,
        fc.nat(),
        (shape, width, owner, tail, version) => {
          const publicId = buildPublicId(owner, 'umum', 'a', tail);
          const url = new URL(loaderUrl('akun-uji', { publicId, version }, shape, width));
          expect(url.origin).toBe('https://res.cloudinary.com');
          const [, cloud, type, action, transformation, format, assetVersion, ...rest] =
            url.pathname.split('/');
          expect([cloud, type, action, format]).toEqual(['akun-uji', 'image', 'upload', 'f_auto']);
          expect(names).toContain(transformation?.replace(/^t_/, ''));
          expect(assetVersion).toBe(`v${version}`);
          expect(rest.join('/')).toBe(publicId);
          expect(url.search).toBe('');
        },
      ),
    );
  });

  it('memilih lebar terdekat yang tidak lebih kecil', () => {
    fc.assert(
      fc.property(fc.integer({ min: 1, max: 1600 }), (width) => {
        const chosen = nearestWidth(width);
        expect(chosen).toBeGreaterThanOrEqual(width);
        expect(deliveryWidths.filter((item) => item >= width && item < chosen)).toEqual([]);
      }),
    );
    expect(nearestWidth(5000)).toBe(1600);
  });

  it('memakai rute lokal hanya untuk cloud palsu', () => {
    const asset = { publicId: 'a/b', version: 1 };
    expect(deliveryUrl(FAKE_CLOUD_NAME, asset, 'site_blur')).toBe(
      '/api/test/media-file/image/upload/t_site_blur/f_auto/v1/a/b',
    );
  });

  it('nama transformasi unik dan definisinya tanpa masukan bebas', () => {
    expect(new Set(namedTransformations.map((item) => item.name)).size).toBe(
      namedTransformations.length,
    );
    expect(namedTransformations).toHaveLength(shapes.length * deliveryWidths.length + 2);
    for (const { definition } of namedTransformations) {
      expect(definition).toMatch(/^[a-z0-9_:,./]+$/);
      expect(definition).not.toMatch(/l_|fetch|http/);
    }
    expect(heightFor('16x9', 1600)).toBe(900);
  });
});

describe('batas berkas', () => {
  const image = { kind: 'image' as const, format: 'png', bytes: 1000, width: 100, height: 100 };

  it('menerima gambar wajar dan menolak setiap pelanggaran', () => {
    expect(mediaViolations(image, { videoEnabled: false })).toEqual([]);
    for (const patch of [
      { format: 'gif' },
      { format: 'svg' },
      { bytes: 0 },
      { bytes: mediaLimits.image.maxBytes + 1 },
      { width: 6001 },
      { width: 5001, height: 5000 },
      { width: null },
    ]) {
      expect(mediaViolations({ ...image, ...patch }, { videoEnabled: true })).toHaveLength(1);
    }
  });

  it('menahan video sampai diaktifkan', () => {
    const video = { kind: 'video' as const, format: 'mp4', bytes: 1000 };
    expect(mediaViolations(video, { videoEnabled: false })).toHaveLength(1);
    expect(mediaViolations(video, { videoEnabled: true })).toEqual([]);
    expect(allowedFormats('video')).toEqual(['mp4', 'webm']);
  });

  it('hanya mengenali tipe MIME dalam daftar', () => {
    expect(describeMime('image/avif')).toEqual({ kind: 'image', format: 'avif' });
    for (const mime of ['image/svg+xml', 'image/gif', 'application/pdf', 'constructor']) {
      expect(describeMime(mime)).toBeUndefined();
    }
    expect(acceptAttribute(false)).not.toContain('video');
    expect(acceptAttribute(true)).toContain('video/mp4');
  });
});
