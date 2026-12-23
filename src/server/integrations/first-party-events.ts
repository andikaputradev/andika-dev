import type { Database } from '@/server/db/database';
import type { EventSink } from '@/server/ports/event-sink';
import { countEvent, countVitals } from '@/server/repositories/measurement-repository';

export function createFirstPartyEventSink(db: Database): EventSink {
  return {
    active: true,
    record: (day, event) => countEvent(db, day, event),
    recordVitals: (day, samples) => countVitals(db, day, samples),
  };
}
