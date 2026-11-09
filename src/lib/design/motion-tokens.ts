const rootBlockPattern = /:root\s*\{(?<body>[^{}]*)\}/u;
const declarationPattern = /(?<name>--[\w-]+)\s*:\s*(?<value>[^;]+);/gu;

export function parseRootDeclarations(css: string): ReadonlyMap<string, string> {
  const stripped = css.replace(/\/\*[\s\S]*?\*\//gu, '');
  const body = rootBlockPattern.exec(stripped)?.groups?.body;
  if (body === undefined) {
    throw new Error('Blok :root tidak ditemukan');
  }
  const declarations = new Map<string, string>();
  for (const match of body.matchAll(declarationPattern)) {
    const { name, value } = match.groups ?? {};
    if (name !== undefined && value !== undefined) {
      declarations.set(name, value.trim().replace(/\s+/gu, ' '));
    }
  }
  return declarations;
}
