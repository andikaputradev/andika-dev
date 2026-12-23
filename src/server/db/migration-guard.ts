const DESTRUCTIVE_PATTERNS: readonly { label: string; pattern: RegExp }[] = [
  { label: 'DROP TABLE', pattern: /\bdrop\s+table\b/i },
  { label: 'DROP COLUMN', pattern: /\bdrop\s+column\b/i },
  { label: 'DROP SCHEMA', pattern: /\bdrop\s+schema\b/i },
  { label: 'DROP TYPE', pattern: /\bdrop\s+type\b/i },
  { label: 'TRUNCATE', pattern: /\btruncate\b/i },
  {
    label: 'ALTER COLUMN TYPE',
    pattern: /\balter\s+column\s+"?[\w]+"?\s+(?:set\s+data\s+)?type\b/i,
  },
];

const APPROVAL_MARKER = /^--\s*owner-approved-destructive:\s*\S.*$/m;

export function stripSqlComments(sql: string): string {
  return sql.replace(/--[^\n]*/g, '').replace(/\/\*[\s\S]*?\*\//g, '');
}

const TRIGGER_EVENT = /\b(?:before|after)\s+(?:(?:insert|update|delete)\s+or\s+)*truncate\s+on\b/gi;

export interface MigrationEvaluation {
  destructive: string[];
  approved: boolean;
  allowed: boolean;
}

export function evaluateMigration(sql: string): MigrationEvaluation {
  const code = stripSqlComments(sql).replace(TRIGGER_EVENT, '');
  const destructive = DESTRUCTIVE_PATTERNS.filter(({ pattern }) => pattern.test(code)).map(
    ({ label }) => label,
  );
  const approved = APPROVAL_MARKER.test(sql);
  return { destructive, approved, allowed: destructive.length === 0 || approved };
}
