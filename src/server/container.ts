import 'server-only';
import type { Auth } from '@/server/auth/auth';
import type { Clock } from '@/server/clock';
import type { AppConfig } from '@/server/config';
import type { Database } from '@/server/db/database';
import type { AppLogger } from '@/server/logging/logger';
import type { CacheInvalidator } from '@/server/ports/cache-invalidator';
import type { Integrations } from '@/server/ports/integrations';
import type { MediaStorage } from '@/server/ports/media-storage';
import { createHealthRepository } from '@/server/repositories/health-repository';
import { createAuditService } from '@/server/services/audit-service';
import { createAuthService } from '@/server/services/auth-service';
import { createContentService } from '@/server/services/content/content-service';
import { createDashboardService } from '@/server/services/dashboard-service';
import { createHealthService } from '@/server/services/health-service';
import { createDatabaseJobLock } from '@/server/services/job-lock';
import { createJobService } from '@/server/services/job-service';
import { createLeadIntakeService } from '@/server/services/lead-intake-service';
import { createLeadOutboxService } from '@/server/services/lead-outbox-service';
import { createLeadService } from '@/server/services/lead-service';
import { createMeasurementService } from '@/server/services/measurement-service';
import { createMediaService } from '@/server/services/media-service';
import { createPublicSiteService } from '@/server/services/public-site-service';
import { createDatabaseRateLimiter } from '@/server/services/rate-limiter';
import { createRedirectService } from '@/server/services/redirect-service';
import { createSearchSubmissionService } from '@/server/services/search-submission-service';
import { createSettingsService } from '@/server/services/settings-service';
import { createTaxonomyService } from '@/server/services/taxonomy-service';
import { createUnitOfWork } from '@/server/unit-of-work';

export interface ContainerDeps {
  config: AppConfig;
  db: Database;
  auth: Auth;
  clock: Clock;
  logger: AppLogger;
  cache: CacheInvalidator;
  storage: MediaStorage;
  integrations: Integrations;
}

export function createContainer(deps: ContainerDeps) {
  const { config, db, auth, clock, logger, cache, storage, integrations } = deps;
  const { namespace, videoEnabled, uploadsEnabled } = config.media;
  const uow = createUnitOfWork(db, cache);
  const content = createContentService({ uow, clock, siteUrl: config.siteUrl });
  const leads = createLeadService({ uow, clock, tokenSecret: config.previewTokenSecret });
  const media = createMediaService({
    uow,
    storage,
    clock,
    logger,
    namespace,
    videoEnabled,
    uploadsEnabled,
  });
  const settings = createSettingsService({ uow, clock });
  const taxonomy = createTaxonomyService({ uow, clock });
  const rateLimiter = createDatabaseRateLimiter(db, clock);
  const publicSite = createPublicSiteService({ db, clock, config, settings, media });
  const leadOutbox = createLeadOutboxService({
    uow,
    clock,
    logger,
    notifiers: integrations.leadNotifiers,
    adminOrigin: new URL(config.authBaseUrl).origin,
  });
  const measurement = createMeasurementService({
    db,
    clock,
    config,
    events: integrations.events,
    rateLimiter,
  });
  return {
    config,
    clock,
    logger,
    storage,
    integrations,
    rateLimiter,
    services: {
      audit: createAuditService(db),
      auth: createAuthService({ auth, uow }),
      content,
      dashboard: createDashboardService({ db, clock, content }),
      health: createHealthService({ repository: createHealthRepository(db), clock }),
      jobs: createJobService({
        uow,
        lock: createDatabaseJobLock(db, clock),
        clock,
        logger,
        storage,
        namespace,
        videoEnabled,
        content,
        leads,
        leadOutbox,
        measurement,
        searchSubmission: createSearchSubmissionService({
          db,
          clock,
          logger,
          notifier: integrations.searchNotifier,
          siteUrl: config.siteUrl,
          sitemap: publicSite.sitemap,
        }),
      }),
      leadIntake: createLeadIntakeService({
        uow,
        clock,
        config,
        rateLimiter,
        turnstile: integrations.turnstile,
        channels: leadOutbox.channels,
        services: publicSite.services,
        privacyPolicy: publicSite.privacyPolicy,
      }),
      leadOutbox,
      leads,
      measurement,
      media,
      publicSite,
      redirects: createRedirectService({ uow, clock }),
      settings,
      taxonomy,
    },
  };
}

export type Container = ReturnType<typeof createContainer>;
