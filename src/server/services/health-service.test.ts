import { describe, expect, it } from 'vitest';
import type { Clock } from '@/server/clock';
import { createHealthService } from './health-service';

function steppingClock(stepMs: number): Clock {
  let current = 1_000;
  return {
    now: () => {
      const value = new Date(current);
      current += stepMs;
      return value;
    },
  };
}

describe('healthService', () => {
  it('melaporkan database aktif dengan latensi dari Clock', async () => {
    const service = createHealthService({
      repository: { ping: () => Promise.resolve() },
      clock: steppingClock(7),
    });
    expect(await service.check()).toEqual({ status: 'ok', database: 'up', latencyMs: 7 });
  });

  it('melaporkan database mati tanpa melempar galat', async () => {
    const service = createHealthService({
      repository: { ping: () => Promise.reject(new Error('timeout')) },
      clock: steppingClock(5),
    });
    expect(await service.check()).toEqual({ status: 'degraded', database: 'down', latencyMs: 5 });
  });
});
