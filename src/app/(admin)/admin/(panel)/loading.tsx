export default function PanelLoading() {
  return (
    <div aria-busy="true" className="grid gap-4">
      <p role="status" className="text-ink-muted">
        Memuat data
      </p>
      <div aria-hidden="true" className="h-8 w-56 rounded-md bg-slot" />
      <div aria-hidden="true" className="h-48 rounded-lg bg-slot" />
    </div>
  );
}
