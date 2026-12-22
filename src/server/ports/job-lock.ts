export interface JobLease {
  runId: string;
}

export interface JobLock {
  acquire: (job: string, leaseSeconds: number) => Promise<JobLease | undefined>;
  finish: (
    lease: JobLease,
    outcome: { status: 'succeeded' | 'failed'; counts: Record<string, unknown>; error?: string },
  ) => Promise<void>;
}
