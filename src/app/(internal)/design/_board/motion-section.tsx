import { bezierGeometry, parseCubicBezier } from '@/lib/design/easing';
import { BoardSection } from './board-section';

const notes: Readonly<Record<string, string>> = {
  '--motion-dur-instant': 'umpan balik tekan dan lepas',
  '--motion-dur-fast': 'perubahan warna, fokus, dan sorotan',
  '--motion-dur-medium': 'modul masuk ke slot, buka dan tutup',
  '--motion-dur-slow': 'transisi kompleks; batas atas 400 ms',
  '--motion-dur-fade': 'pengganti gerak besar pada mode reduced',
  '--motion-ease-standard': 'masuk dan keluar umum; mulai cepat, berhenti dengan perlambatan panjang',
  '--motion-ease-exit': 'elemen keluar; durasi sekitar 60 sampai 70 persen dari masuk',
  '--motion-ease-click': 'klik: overshoot kecil saat modul mengunci',
  '--motion-stagger': 'jeda antaritem, 30 sampai 50 ms',
  '--click-rise': 'tinggi awal modul sebelum turun ke slot',
  '--click-run': 'geser horizontal sepanjang kemiringan logo',
};

const easings = [
  { token: '--motion-ease-standard', title: 'Standar' },
  { token: '--motion-ease-exit', title: 'Keluar' },
  { token: '--motion-ease-click', title: 'Klik' },
] as const;

const principles = [
  'Satu momen penanda: klik. Bagian lain situs tenang dan disiplin.',
  'Gerak menjelaskan urutan atau aksi pengunjung, bukan menghias.',
  'Anggaran perhatian: paling banyak dua gerak yang menuntut perhatian pada satu layar.',
  'Tiga mode: penuh, kurangi, dan minimal; mode kurangi mengganti gerak besar dengan perpindahan instan.',
] as const;

function viewBoxHeight(viewBox: string): number {
  return Number(viewBox.split(' ')[3]);
}

export function MotionSection({ tokens }: Readonly<{ tokens: ReadonlyMap<string, string> }>) {
  const curves = easings.map(({ token, title }) => {
    const value = tokens.get(token) ?? '';
    return { token, title, value, geometry: bezierGeometry(parseCubicBezier(value), 100) };
  });
  const sharedViewBox = curves.reduce(
    (tallest, { geometry }) =>
      viewBoxHeight(geometry.viewBox) > viewBoxHeight(tallest) ? geometry.viewBox : tallest,
    curves[0]?.geometry.viewBox ?? '0 0 100 100',
  );
  return (
    <BoardSection
      id="gerak"
      title="Gerak"
      intro="Koreografi, bukan taburan efek. Token di bawah dibaca langsung dari src/styles/motion.css. Gerak hanya memakai transform dan opacity."
    >
      <div className="grid gap-4">
        <h3 className="type-h3">Klik: gerak penanda</h3>
        <p className="type-body text-ink-muted">
          Modul meluncur sepanjang kemiringan logo ke slotnya, mengunci dengan overshoot kecil, lalu
          menjadi kuning. Coba dengan klik atau tombol spasi. Pada pengaturan kurangi gerak, modul
          berpindah seketika.
        </p>
        <div className="cut-plate outlined cut-lg px-10 pb-10 pt-16">
          <input id="klik-demo" type="checkbox" className="klik-input sr-only" />
          <label htmlFor="klik-demo" className="klik-stage">
            <span className="sr-only">Pasang modul </span>
            <span aria-hidden="true" className="module-piece module-ghost">
              Profil usaha
            </span>
            <span aria-hidden="true" className="module-piece klik-module">
              Profil usaha
            </span>
            <span className="sr-only">Profil usaha</span>
          </label>
        </div>
      </div>

      <div className="grid gap-4">
        <h3 className="type-h3">Kurva easing</h3>
        <ul className="frame-grid">
          {curves.map(({ token, title, value, geometry }) => (
            <li key={token} className="cut-plate outlined cut-md p-4">
              <svg
                viewBox={sharedViewBox}
                role="img"
                aria-label={`Kurva ${title}: ${value}`}
                className="h-auto w-full"
              >
                <path
                  d={geometry.reference}
                  fill="none"
                  className="stroke-line-soft"
                  strokeWidth={2}
                  vectorEffect="non-scaling-stroke"
                />
                <path
                  d={geometry.curve}
                  fill="none"
                  className="stroke-action"
                  strokeWidth={3}
                  vectorEffect="non-scaling-stroke"
                />
              </svg>
              <p className="type-label mt-2">{title}</p>
              <p className="text-sm text-ink-muted">{value}</p>
            </li>
          ))}
        </ul>
      </div>

      <div className="grid gap-4">
        <h3 className="type-h3">Token gerak</h3>
        <div className="table-scroll" role="region" aria-label="Tabel token gerak" tabIndex={0}>
          <table className="spec-table">
            <caption>Dibaca dari blok :root pada src/styles/motion.css.</caption>
            <thead>
              <tr>
                <th scope="col">Token</th>
                <th scope="col">Nilai</th>
                <th scope="col">Dipakai untuk</th>
              </tr>
            </thead>
            <tbody>
              {[...tokens.entries()].map(([name, value]) => (
                <tr key={name}>
                  <th scope="row">{name}</th>
                  <td>{value}</td>
                  <td>{notes[name] ?? 'tanpa keterangan'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid gap-4">
        <h3 className="type-h3">Prinsip</h3>
        <ul className="type-body grid list-disc gap-2 ps-5">
          {principles.map((principle) => (
            <li key={principle}>{principle}</li>
          ))}
        </ul>
      </div>
    </BoardSection>
  );
}
