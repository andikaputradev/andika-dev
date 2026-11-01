import { readFileSync, writeFileSync } from 'node:fs';
import { renderTokenDocs } from '../../src/lib/design/token-docs';

const target = 'docs/design/01-token.md';
const css = readFileSync('src/styles/tokens.css', 'utf8');
const date = process.argv[2] ?? new Date().toISOString().slice(0, 10);
writeFileSync(target, renderTokenDocs(css, date));
process.stdout.write(`Dokumen token ditulis: ${target}\n`);
