/** @type {import('dependency-cruiser').IConfiguration} */
module.exports = {
  forbidden: [
    {
      name: 'no-circular',
      severity: 'error',
      comment: 'Siklus dependensi tidak diizinkan.',
      from: {},
      to: { circular: true },
    },
    {
      name: 'client-no-server',
      severity: 'error',
      comment: 'Komponen dan UI fitur tidak boleh mengimpor modul server.',
      from: { path: '^src/(components|features/[^/]+/components)/' },
      to: { path: '^src/server/' },
    },
    {
      name: 'domain-pure',
      severity: 'error',
      comment: 'Logika domain murni tidak boleh bergantung pada framework atau database.',
      from: { path: '^src/features/[^/]+/domain/' },
      to: { path: 'node_modules/(next|react|react-dom|drizzle-orm|pg)/' },
    },
    {
      name: 'repositories-no-services',
      severity: 'error',
      comment: 'Dependensi mengarah ke dalam: repository tidak mengenal service.',
      from: { path: '^src/server/repositories/' },
      to: { path: '^src/server/services/' },
    },
    {
      name: 'services-no-container',
      severity: 'error',
      comment: 'Hanya lapisan handler yang boleh memakai composition root.',
      from: { path: '^src/server/(services|repositories|db)/' },
      to: { path: '^src/server/(app-)?container' },
    },
    {
      name: 'schema-only-in-data-layer',
      severity: 'error',
      comment: 'Skema Drizzle hanya diimpor oleh lapisan data, skrip, dan tes.',
      from: {
        pathNot: '^(src/server/(db|repositories)/|scripts/|tests/|drizzle\\.config\\.ts)',
      },
      to: { path: '^src/server/db/schema/' },
    },
    {
      name: 'content-no-components',
      severity: 'error',
      comment: 'Modul konten tertipe tidak boleh mengimpor komponen atau rute.',
      from: { path: '^src/content/' },
      to: { path: '^src/(components|features/[^/]+/components|app)/' },
    },
    {
      name: 'fixtures-only-design',
      severity: 'error',
      comment: 'Fixture contoh hanya boleh diimpor rute /design, tes, dan fixture itu sendiri.',
      from: {
        pathNot:
          '^src/app/\\(internal\\)/design/|\\.(test|spec)\\.[tj]sx?$|^tests/|^src/design-fixtures/',
      },
      to: { path: '^src/design-fixtures/' },
    },
    {
      name: 'media-lib-pure',
      severity: 'error',
      comment: 'Aturan media di src/lib/media dipakai klien dan server, jadi harus murni.',
      from: { path: '^src/lib/media/', pathNot: '\\.test\\.ts$' },
      to: { path: '^src/(server|app|components)/|node_modules/(cloudinary|next|react|pg)/' },
    },
    {
      name: 'cloudinary-only-adapter',
      severity: 'error',
      comment: 'SDK Cloudinary memegang rahasia dan hanya boleh dimuat adaptor server.',
      from: { pathNot: '^src/server/media/' },
      to: { path: 'node_modules/cloudinary/' },
    },
    {
      name: 'admin-ui-no-server',
      severity: 'error',
      comment: 'Komponen admin memanggil server hanya lewat Server Actions.',
      from: { path: '^src/app/\\(admin\\)/admin/_ui/' },
      to: { path: '^src/server/', dependencyTypesNot: ['type-only'] },
    },
    {
      name: 'handlers-no-data-layer',
      severity: 'error',
      comment: 'Rute dan aksi melewati service, tidak langsung ke repository atau database.',
      from: { path: '^src/app/' },
      to: { path: '^src/server/(repositories|db)/', dependencyTypesNot: ['type-only'] },
    },
    {
      name: 'no-test-in-production',
      severity: 'error',
      comment: 'Kode produksi tidak boleh mengimpor berkas tes.',
      from: { path: '^src/', pathNot: '\\.(test|spec)\\.[tj]sx?$' },
      to: { path: '\\.(test|spec)\\.[tj]sx?$|^tests/' },
    },
  ],
  options: {
    doNotFollow: { path: 'node_modules' },
    tsConfig: { fileName: 'tsconfig.json' },
    tsPreCompilationDeps: true,
    exclude: { path: '\\.next|coverage' },
    enhancedResolveOptions: {
      exportsFields: ['exports'],
      conditionNames: ['import', 'require', 'node', 'default', 'types'],
    },
  },
};
