import { describe, expect, it } from 'vitest';
import { dailyDigest, networkOf } from './ip-digest';

const secret = 'rahasia-digest-uji-yang-cukup-panjang-01';
const morning = new Date('2026-12-23T01:00:00Z');
const evening = new Date('2026-12-23T23:59:59Z');
const nextDay = new Date('2026-12-24T00:00:00Z');

describe('digest jaringan harian', () => {
  it('tidak memuat alamat asli dan tetap sama sepanjang hari', () => {
    const digest = dailyDigest(secret, 'ip', '203.0.113.7', morning);
    expect(digest).toMatch(/^[0-9a-f]{32}$/);
    expect(dailyDigest(secret, 'ip', '203.0.113.7', evening)).toBe(digest);
  });

  it('berganti menurut hari, tujuan, rahasia, dan alamat', () => {
    const digest = dailyDigest(secret, 'ip', '203.0.113.7', morning);
    const others = [
      dailyDigest(secret, 'ip', '203.0.113.7', nextDay),
      dailyDigest(secret, 'kontak', '203.0.113.7', morning),
      dailyDigest(`${secret}x`, 'ip', '203.0.113.7', morning),
      dailyDigest(secret, 'ip', '203.0.113.8', morning),
    ];
    expect(new Set([digest, ...others]).size).toBe(5);
  });

  it.each([
    ['203.0.113.7', '203.0.113.7'],
    ['::ffff:203.0.113.7', '203.0.113.7'],
    ['2001:db8:1:2:3:4:5:6', '2001:db8:1:2'],
    ['2001:0db8:0001:0002::9', '2001:db8:1:2'],
    ['2001:db8::1', '2001:db8:0:0'],
    ['::1', '0:0:0:0'],
    ['tidak-diketahui', 'tidak-diketahui'],
  ])('mengelompokkan %s menjadi %s', (ip, network) => {
    expect(networkOf(ip)).toBe(network);
  });
});
