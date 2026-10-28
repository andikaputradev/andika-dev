import type { Clock } from '@/server/clock';
import type { HealthRepository } from '@/server/repositories/health-repository';

interface HealthStatus {
  status: 'ok' | 'degraded';
  database: 'up' | 'down';
  latencyMs: number;
}

export interface HealthService {
  check: () => Promise<HealthStatus>;
}

export function createHealthService(deps: {
  repository: HealthRepository;
  clock: Clock;
}): HealthService {
  return {
    check: async () => {
      const startedAt = deps.clock.now().getTime();
      try {
        await deps.repository.ping();
        const latencyMs = deps.clock.now().getTime() - startedAt;
        return { status: 'ok', database: 'up', latencyMs };
      } catch {
        const latencyMs = deps.clock.now().getTime() - startedAt;
        return { status: 'degraded', database: 'down', latencyMs };
      }
    },
  };
}
