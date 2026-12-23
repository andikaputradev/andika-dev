import { loadLocalEnv } from './lib/load-env';
import { scanDirectory } from './lib/scan-bundle';

loadLocalEnv();

const directory = `${process.env.NEXT_DIST_DIR ?? '.next'}/static`;
const { files, findings } = scanDirectory(directory, process.env);
if (files === 0) {
  console.error(`Tidak ada berkas klien pada ${directory}; jalankan build lebih dulu.`);
  process.exit(1);
}
if (findings.length > 0) {
  for (const { file, reason } of findings) console.error(`${file}: ${reason}`);
  process.exit(1);
}
console.log(`Bundel klien bersih (${files} berkas diperiksa).`);
