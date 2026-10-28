import { Writable } from 'node:stream';
import { describe, expect, it } from 'vitest';
import { createLogger } from './logger';

function capture() {
  const lines: string[] = [];
  const stream = new Writable({
    write(chunk: Buffer, _encoding, callback) {
      lines.push(chunk.toString());
      callback();
    },
  });
  return { lines, stream };
}

describe('createLogger', () => {
  it('menyamarkan data sensitif dan menyertakan metadata layanan', () => {
    const { lines, stream } = capture();
    const logger = createLogger({ level: 'info', environment: 'test', release: 'abc123' }, stream);
    logger.info(
      { user: { email: 'orang@example.com', password: 'rahasia' }, token: 'tkn', note: 'aman' },
      'uji',
    );
    const entry = JSON.parse(lines[0] ?? '{}') as Record<string, unknown>;
    expect(entry['token']).toBe('[REDACTED]');
    expect(entry['user']).toEqual({ email: '[REDACTED]', password: '[REDACTED]' });
    expect(entry['note']).toBe('aman');
    expect(entry['service']).toBe('andikadev-web');
    expect(entry['env']).toBe('test');
    expect(entry['release']).toBe('abc123');
    expect(entry['level']).toBe('info');
    expect(lines[0]).not.toContain('orang@example.com');
  });

  it('menghormati level log', () => {
    const { lines, stream } = capture();
    createLogger({ level: 'error' }, stream).info('tidak tercatat');
    expect(lines).toHaveLength(0);
  });
});
