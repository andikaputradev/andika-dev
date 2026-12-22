import { writeFileSync } from 'node:fs';
import { budgetProblems, measureRoutes } from './lib/bundle-budget';

const { sizes, editorChunks } = measureRoutes(process.env.NEXT_DIST_DIR ?? '.next');
writeFileSync('bundle-report.json', `${JSON.stringify(sizes, null, 2)}\n`);
console.table(
  sizes.map(({ route, kb, limitKb, hasEditor }) => ({
    rute: route,
    'gzip kB': kb,
    'batas kB': limitKb ?? '-',
    editor: hasEditor ? 'ya' : 'tidak',
  })),
);
const problems = budgetProblems(sizes, editorChunks);
if (problems.length > 0) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log('Anggaran bundel terpenuhi; editor hanya dimuat dinamis.');
