import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { jobNames } from '../src/server/services/job-service';
import { deployProblems } from './lib/deploy-config';

const DEPLOY_FILE = /(?:^|\/)(?:vercel\.(?:json|ts)|\.vercel\/.*|\.env(?:\..+)?)$/;

const files = execFileSync('git', ['ls-files'], { encoding: 'utf8' })
  .split('\n')
  .filter((path) => DEPLOY_FILE.test(path))
  .map((path) => ({ path, text: readFileSync(path, 'utf8').replace(/^\s*#.*$/gm, '') }));
const tracked = files.map(({ path }) => path).filter((path) => /\.env(?!\.example$)/.test(path));
const problems = [
  ...tracked.map((path) => `${path}: berkas env tidak boleh masuk repositori`),
  ...deployProblems(files, JSON.parse(readFileSync('vercel.json', 'utf8')), jobNames),
];
if (problems.length > 0) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log(`Konfigurasi deploy lulus (${files.length} berkas, ${jobNames.length} job).`);
