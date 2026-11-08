import { LogoAp } from '@/components/brand/logo-ap';
import { ThemeToggle } from '@/components/theme/theme-toggle';
import { env } from '@/config/env';

const sections = [
  { id: 'logo', label: 'Logo dan sudut' },
  { id: 'palet', label: 'Palet' },
  { id: 'tipografi', label: 'Tipografi' },
  { id: 'bentuk', label: 'Bentuk' },
  { id: 'gerak', label: 'Gerak' },
  { id: 'ikon', label: 'Ikon' },
  { id: 'harga', label: 'Harga' },
] as const;

export function BoardHeader() {
  return (
    <header className="board-section rail">
      <div className="flex flex-wrap items-start justify-between gap-6 pt-3">
        <div className="grid gap-4">
          <LogoAp className="h-12 w-auto text-ink" />
          <h1 className="type-display">Galeri desain</h1>
        </div>
        <ThemeToggle />
      </div>
      <p className="type-body mt-4">
        Papan identitas Rakit untuk checkpoint C1: logo, palet dua tema, tipografi, bahasa bentuk,
        gerak, ikon, dan format harga. Halaman internal: hanya tampil pada tahap preview, tidak
        diindeks mesin pencari, dan tidak masuk peta situs.
      </p>
      <p className="type-body mt-3 text-ink-muted">
        Rujukan tertulis: docs/design/00-identitas.md (konsep dan keputusan) dan
        docs/design/01-token.md (token yang dibangkitkan dari CSS).
      </p>
      <dl className="mt-6 grid grid-cols-[max-content_1fr] gap-x-6 gap-y-1 text-sm">
        <dt className="type-label">Tahap situs</dt>
        <dd data-testid="site-stage">{env.SITE_STAGE}</dd>
        <dt className="type-label">Lingkungan</dt>
        <dd data-testid="site-env">{env.VERCEL_ENV ?? 'lokal'}</dd>
      </dl>
      <nav aria-label="Bagian papan identitas" className="mt-6">
        <ul className="board-nav">
          {sections.map(({ id, label }) => (
            <li key={id}>
              <a href={`#${id}`} className="type-label">
                {label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
