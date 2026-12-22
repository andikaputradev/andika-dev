const FORBIDDEN_DASH = /[\u2013\u2014]/;

export interface DashFinding {
  line: number;
  column: number;
  codePoint: string;
}

export function containsForbiddenDash(text: string): boolean {
  return FORBIDDEN_DASH.test(text);
}

export function findForbiddenDashes(text: string): DashFinding[] {
  const findings: DashFinding[] = [];
  const lines = text.split('\n');
  lines.forEach((content, index) => {
    for (let column = 0; column < content.length; column += 1) {
      const code = content.charCodeAt(column);
      if (code === 0x2013 || code === 0x2014) {
        findings.push({
          line: index + 1,
          column: column + 1,
          codePoint: `U+${code.toString(16).toUpperCase().padStart(4, '0')}`,
        });
      }
    }
  });
  return findings;
}

export function normalizeDashes(text: string): string {
  return text.replace(/[\u2013\u2014]/g, '-');
}
