import { z } from 'zod';

const vercelSchema = z.object({
  crons: z.array(z.object({ path: z.string(), schedule: z.string() })).default([]),
  env: z.record(z.string(), z.unknown()).optional(),
  build: z.object({ env: z.record(z.string(), z.unknown()).optional() }).optional(),
});

const FAKE_DRIVER = /MEDIA_DRIVER["']?\s*[:=]\s*["']?fake/;

export interface DeployFile {
  path: string;
  text: string;
}

export function deployProblems(
  files: readonly DeployFile[],
  vercelJson: unknown,
  jobs: readonly string[],
): string[] {
  const problems = files
    .filter(({ text }) => FAKE_DRIVER.test(text))
    .map(({ path }) => `${path}: MEDIA_DRIVER=fake dilarang pada konfigurasi deploy`);
  const parsed = vercelSchema.safeParse(vercelJson);
  if (!parsed.success) return [...problems, 'vercel.json: bentuk tidak dikenal'];
  const { crons, env, build } = parsed.data;
  if (env !== undefined || build?.env !== undefined) {
    problems.push('vercel.json: variabel lingkungan harus diisi di dasbor Vercel, bukan di berkas');
  }
  const scheduled = crons.map(({ path }) => path);
  for (const job of jobs) {
    const count = scheduled.filter((path) => path === `/api/cron/${job}`).length;
    if (count !== 1) problems.push(`vercel.json: job ${job} dijadwalkan ${count} kali`);
  }
  const known = new Set(jobs.map((job) => `/api/cron/${job}`));
  for (const path of scheduled) {
    if (!known.has(path)) problems.push(`vercel.json: ${path} bukan job yang dikenal`);
  }
  return problems;
}
