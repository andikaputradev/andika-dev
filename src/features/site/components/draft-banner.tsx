export function DraftBanner({ path }: Readonly<{ path: string }>) {
  return (
    <aside
      aria-label="Pratinjau draf"
      className="flex flex-wrap items-center gap-x-6 gap-y-2 border-b-2 border-line bg-signal px-4 py-2 text-signal-ink"
    >
      <p>
        <strong>Pratinjau draf</strong> untuk {path}. Halaman ini hanya terlihat oleh Anda.
      </p>
      <form action="/api/draft/exit" method="post">
        <button type="submit" className="min-h-11 font-bold underline">
          Tutup pratinjau
        </button>
      </form>
    </aside>
  );
}
