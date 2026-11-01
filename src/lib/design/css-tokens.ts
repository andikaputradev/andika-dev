export type ThemeName = 'light' | 'dark';

export interface TokenSheet {
  readonly primitives: ReadonlyMap<string, string>;
  readonly light: ReadonlyMap<string, string>;
  readonly dark: ReadonlyMap<string, string>;
  readonly shared: ReadonlyMap<string, string>;
}

export const semanticTokenNames = [
  'page',
  'surface',
  'raised',
  'slot',
  'ink',
  'ink-muted',
  'line',
  'line-soft',
  'hole',
  'action',
  'action-hover',
  'action-ink',
  'link',
  'signal',
  'signal-ink',
  'success',
  'danger',
  'danger-ink',
  'focus-accent',
  'focus-ring',
] as const;

const blockPattern = /([^{}]+)\{([^{}]*)\}/g;
const declarationPattern = /(--[\w-]+)\s*:\s*([^;]+);/g;
const referencePattern = /^var\((--[\w-]+)\)$/;

export function parseTokenSheet(css: string): TokenSheet {
  const stripped = css.replace(/\/\*[\s\S]*?\*\//g, '');
  if (stripped.includes('@')) {
    throw new Error('Lembar token tidak boleh memuat at-rule agar dapat diurai');
  }
  const primitives = new Map<string, string>();
  const light = new Map<string, string>();
  const dark = new Map<string, string>();
  const shared = new Map<string, string>();

  for (const [, selectorText = '', body = ''] of stripped.matchAll(blockPattern)) {
    const selectors = selectorText.split(',').map((selector) => selector.trim());
    const isDark = selectors.some((selector) => selector.includes('dark'));
    const isLight = selectors.some((selector) => selector.includes("[data-theme='light']"));
    let target = primitives;
    if (isDark && isLight) {
      target = shared;
    } else if (isDark) {
      target = dark;
    } else if (isLight) {
      target = light;
    }
    for (const [, name = '', value = ''] of body.matchAll(declarationPattern)) {
      target.set(name, value.trim().replace(/\s+/g, ' '));
    }
  }
  return { primitives, light, dark, shared };
}

export function resolveToken(
  sheet: TokenSheet,
  theme: ThemeName,
  token: string,
  trail: readonly string[] = [],
): string {
  const name = `--${token}`;
  if (trail.includes(name)) {
    throw new Error(`Siklus pada token: ${[...trail, name].join(' > ')}`);
  }
  const scoped = theme === 'light' ? sheet.light : sheet.dark;
  const raw = scoped.get(name) ?? sheet.shared.get(name) ?? sheet.primitives.get(name);
  if (raw === undefined) {
    throw new Error(`Token tidak terdefinisi pada tema ${theme}: ${name}`);
  }
  const reference = referencePattern.exec(raw)?.[1];
  return reference === undefined
    ? raw
    : resolveToken(sheet, theme, reference.slice(2), [...trail, name]);
}
