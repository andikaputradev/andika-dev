import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';
import tseslint from 'typescript-eslint';

const clientRestriction = {
  patterns: [
    {
      group: ['@/server/*', '**/server/**'],
      message: 'Komponen tidak boleh mengimpor modul server.',
    },
  ],
};

const domainRestriction = {
  paths: ['next', 'react', 'react-dom', 'drizzle-orm', 'pg'].map((name) => ({
    name,
    message: 'Logika domain murni tidak boleh bergantung pada framework atau database.',
  })),
  patterns: [
    { group: ['next/*', 'drizzle-orm/*', '@/server/*'], message: 'Logika domain harus murni.' },
  ],
};

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    files: ['**/*.{ts,tsx}'],
    extends: [tseslint.configs.strictTypeChecked],
    languageOptions: {
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-non-null-assertion': 'error',
      '@typescript-eslint/ban-ts-comment': [
        'error',
        { 'ts-expect-error': 'allow-with-description', minimumDescriptionLength: 10 },
      ],
      '@typescript-eslint/consistent-type-imports': 'error',
      '@typescript-eslint/no-floating-promises': 'error',
      '@typescript-eslint/restrict-template-expressions': ['error', { allowNumber: true }],
    },
  },
  {
    files: ['src/components/**/*.{ts,tsx}', 'src/features/**/components/**/*.{ts,tsx}'],
    rules: { 'no-restricted-imports': ['error', clientRestriction] },
  },
  {
    files: ['src/features/**/domain/**/*.ts'],
    rules: { 'no-restricted-imports': ['error', domainRestriction] },
  },
  globalIgnores([
    '.next/**',
    '.next-produksi/**',
    '.next-situs/**',
    'out/**',
    'coverage/**',
    'drizzle/**',
    'design/**',
    'playwright-report/**',
    'test-results/**',
    'next-env.d.ts',
    'sbom.cdx.json',
  ]),
]);
