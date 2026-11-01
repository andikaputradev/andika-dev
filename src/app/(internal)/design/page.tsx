import { ThemeToggle } from '@/components/theme/theme-toggle';
import { env } from '@/config/env';
import { requireDesignGallery } from './gate';

export default async function DesignPage() {
  await requireDesignGallery();
  return (
    <main id="konten-utama" className="mx-auto max-w-3xl px-6 py-16">
      <h1 className="text-3xl font-semibold tracking-tight">Galeri desain</h1>
      <p className="mt-4 text-muted-foreground">
        Halaman internal untuk meninjau token, tipografi, dan komponen. Tidak tersedia di produksi
        dan tidak diindeks mesin pencari.
      </p>
      <dl className="mt-8 grid grid-cols-[max-content_1fr] gap-x-6 gap-y-2 text-sm">
        <dt className="font-medium">Tahap situs</dt>
        <dd data-testid="site-stage">{env.SITE_STAGE}</dd>
        <dt className="font-medium">Lingkungan</dt>
        <dd data-testid="site-env">{env.VERCEL_ENV ?? 'lokal'}</dd>
      </dl>
      <ThemeToggle className="mt-8" />
    </main>
  );
}
