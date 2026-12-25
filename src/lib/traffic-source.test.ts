import { describe, expect, it } from 'vitest';
import { OTHER_SOURCE, sourceGroup } from './traffic-source';

describe('kelompok sumber kunjungan', () => {
  it.each([
    ['Instagram', 'instagram'],
    ['ig', 'instagram'],
    ['l.instagram.com', 'instagram'],
    ['www.google.co.id', 'google'],
    ['com.google.android.googlequicksearchbox', 'google'],
    ['t.me', 'telegram'],
    ['lm.facebook.com', 'facebook'],
    ['wa.me', 'whatsapp'],
    ['google.contoh-palsu.test.', OTHER_SOURCE],
    ['notgoogle.com', OTHER_SOURCE],
    ['kampanye bebas', OTHER_SOURCE],
    ['<script>', OTHER_SOURCE],
    ['nama@contoh.com', OTHER_SOURCE],
  ])('memetakan %s ke %s', (value, group) => {
    expect(sourceGroup(value)).toBe(group);
  });

  it('membedakan kunjungan langsung dari sumber yang tidak dikenal', () => {
    expect([sourceGroup(null), sourceGroup(undefined), sourceGroup(' ')]).toEqual([
      null,
      null,
      null,
    ]);
  });
});
