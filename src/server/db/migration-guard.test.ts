import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { evaluateMigration, stripSqlComments } from './migration-guard';

const identifier = fc.stringMatching(/^[a-z][a-z_]{0,15}$/);

describe('evaluateMigration', () => {
  it('mengizinkan migrasi aditif', () => {
    const sql = 'CREATE TABLE "x" ("id" uuid);\nALTER TABLE "x" ADD COLUMN "y" text;';
    expect(evaluateMigration(sql)).toEqual({ destructive: [], approved: false, allowed: true });
  });

  it('menandai setiap jenis pernyataan destruktif', () => {
    const cases: [string, string][] = [
      ['DROP TABLE "x";', 'DROP TABLE'],
      ['ALTER TABLE "x" DROP COLUMN "y";', 'DROP COLUMN'],
      ['TRUNCATE "x";', 'TRUNCATE'],
      ['ALTER TABLE "x" ALTER COLUMN "y" SET DATA TYPE integer;', 'ALTER COLUMN TYPE'],
      ['DROP SCHEMA "s";', 'DROP SCHEMA'],
      ['DROP TYPE "t";', 'DROP TYPE'],
    ];
    for (const [sql, label] of cases) {
      expect(evaluateMigration(sql).destructive).toContain(label);
      expect(evaluateMigration(sql).allowed).toBe(false);
    }
  });

  it('tidak menandai komentar', () => {
    expect(stripSqlComments('-- DROP TABLE x\nselect 1;')).not.toContain('DROP');
    expect(evaluateMigration('/* DROP TABLE x */ select 1;').allowed).toBe(true);
  });

  it('properti: DROP TABLE apa pun ditolak tanpa penanda dan diizinkan dengan penanda', () => {
    fc.assert(
      fc.property(identifier, (name) => {
        const sql = `DROP TABLE "${name}";`;
        const approvedSql = `-- owner-approved-destructive: alasan tertulis pemilik\n${sql}`;
        expect(evaluateMigration(sql).allowed).toBe(false);
        expect(evaluateMigration(approvedSql).allowed).toBe(true);
      }),
    );
  });

  it('properti: pernyataan destruktif dalam komentar tidak pernah ditolak', () => {
    fc.assert(
      fc.property(identifier, (name) => {
        expect(evaluateMigration(`-- DROP TABLE ${name}\nselect 1;`).allowed).toBe(true);
      }),
    );
  });

  it('mengizinkan pemicu yang menolak TRUNCATE tetapi tetap menangkap perintah TRUNCATE', () => {
    const trigger =
      'CREATE TRIGGER t BEFORE UPDATE OR DELETE OR TRUNCATE ON "audit_logs" FOR EACH STATEMENT EXECUTE FUNCTION f();';
    expect(evaluateMigration(trigger).allowed).toBe(true);
    expect(evaluateMigration(`${trigger}\nTRUNCATE "audit_logs";`)).toMatchObject({
      allowed: false,
      destructive: ['TRUNCATE'],
    });
  });
});
