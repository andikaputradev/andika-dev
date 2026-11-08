import { readFile, stat } from 'node:fs/promises';
import { join } from 'node:path';
import { parseTokenSheet, type TokenSheet } from '@/lib/design/css-tokens';
import { parseRootDeclarations } from '@/lib/design/motion-tokens';

async function readStyleSheet(name: string): Promise<string> {
  return readFile(join(process.cwd(), 'src', 'styles', name), 'utf8');
}

export async function loadTokenSheet(): Promise<TokenSheet> {
  return parseTokenSheet(await readStyleSheet('tokens.css'));
}

export async function loadMotionTokens(): Promise<ReadonlyMap<string, string>> {
  return parseRootDeclarations(await readStyleSheet('motion.css'));
}

export async function loadFontBytes(): Promise<number> {
  const file = join(process.cwd(), 'src', 'assets', 'fonts', 'archivo-variable-latin-subset.woff2');
  return (await stat(file)).size;
}
