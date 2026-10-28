import 'server-only';
import type { Clock } from '@/server/clock';
import type { Database } from '@/server/db/database';
import type { AppLogger } from '@/server/logging/logger';
import { createFaqRepository } from '@/server/repositories/faq-repository';
import { createHealthRepository } from '@/server/repositories/health-repository';
import { createFaqService } from '@/server/services/faq-service';
import { createHealthService } from '@/server/services/health-service';

interface ContainerDeps {
  db: Database;
  clock: Clock;
  logger: AppLogger;
}

export function createContainer({ db, clock, logger }: ContainerDeps) {
  return {
    clock,
    logger,
    services: {
      faq: createFaqService({ repository: createFaqRepository(db), clock, logger }),
      health: createHealthService({ repository: createHealthRepository(db), clock }),
    },
  };
}

export type Container = ReturnType<typeof createContainer>;
