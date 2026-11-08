import type { TokenSheet } from '@/lib/design/css-tokens';
import { formatRupiah } from '@/lib/format';
import { BoardSection } from './board-section';

const scaleRows = [
  {
    role: 'Tampilan (hero)',
    size: '--fs-display',
    weight: '--wght-display',
    width: '--wdth-display',
    line: '--lh-display',
  },
  {
    role: 'Judul bagian',
    size: '--fs-h2',
    weight: '--wght-heading',
    width: '--wdth-body',
    line: '--lh-heading',
  },
  {
    role: 'Judul kecil',
    size: '--fs-h3',
    weight: '--wght-heading',
    width: '--wdth-body',
    line: '--lh-heading',
  },
  {
    role: 'Teks pengantar',
    size: '--fs-lg',
    weight: '--wght-body',
    width: '--wdth-body',
    line: '--lh-body',
  },
  {
    role: 'Badan teks',
    size: '--fs-base',
    weight: '--wght-body',
    width: '--wdth-body',
    line: '--lh-body',
  },
  {
    role: 'Label dan harga',
    size: '--fs-sm',
    weight: '--wght-label',
    width: '--wdth-label',
    line: '--lh-label',
  },
] as const;

const weights = [400, 600, 800] as const;
const widths = [85, 100, 112] as const;

const bytesFormatter = new Intl.NumberFormat('id-ID');

export function TypographySection({
  sheet,
  fontBytes,
}: Readonly<{ sheet: TokenSheet; fontBytes: number }>) {
  const read = (token: string): string => sheet.primitives.get(token) ?? 'tidak terdefinisi';
  return (
    <BoardSection
      id="tipografi"
      title="Tipografi"
      intro={`Satu keluarga variabel, Archivo, memberi dua suara dari satu berkas: judul mengembang seperti papan nama bengkel, label menyempit seperti pelat nama. Berkas turunan ${bytesFormatter.format(fontBytes)} byte (anggaran 90 KB), lisensi SIL OFL 1.1.`}
    >
      <div className="grid gap-6">
        <p className="type-display">Website dan aplikasi Android, dirakit sesuai kebutuhan Anda.</p>
        <p className="type-h2">Harga tertulis sebelum uang muka</p>
        <p className="type-h3">Serah terima dan pelunasan</p>
        <p className="type-body">
          Ceritakan usaha dan tujuan Anda lewat WhatsApp atau formulir. Anda menerima ruang
          lingkup, jadwal, dan harga tertulis sebelum membayar uang muka. Panjang baris dibatasi
          sekitar 68 karakter agar nyaman dibaca di layar lebar maupun layar ponsel.
        </p>
        <p className="type-label">Terpasang, Menunggu, Tanya harga</p>
      </div>

      <div className="grid gap-4">
        <h3 className="type-h3">Skala dan peran</h3>
        <div className="table-scroll" role="region" aria-label="Tabel skala tipografi" tabIndex={0}>
          <table className="spec-table">
            <caption>Nilai dibaca langsung dari src/styles/tokens.css.</caption>
            <thead>
              <tr>
                <th scope="col">Peran</th>
                <th scope="col">Ukuran</th>
                <th scope="col">Bobot</th>
                <th scope="col">Lebar</th>
                <th scope="col">Tinggi baris</th>
              </tr>
            </thead>
            <tbody>
              {scaleRows.map(({ role, size, weight, width, line }) => (
                <tr key={role}>
                  <th scope="row">{role}</th>
                  <td>{read(size)}</td>
                  <td className="numeric">{read(weight)}</td>
                  <td className="numeric">{read(width)}</td>
                  <td className="numeric">{read(line)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="type-body text-ink-muted">
          Judul tampilan memakai lebar {read('--wdth-display-narrow')} pada layar sempit agar kata
          panjang tidak patah. Judul adalah elemen desain lewat kontras bobot dan lebar, bukan lewat
          warna, huruf miring, atau huruf kapital semua.
        </p>
      </div>

      <div className="grid gap-4">
        <h3 className="type-h3">Sumbu bobot dan lebar</h3>
        <ul className="axis-grid">
          {weights.flatMap((weight) =>
            widths.map((width) => (
              <li
                key={`${String(weight)}-${String(width)}`}
                className="cut-plate outlined cut-sm p-3"
              >
                <span
                  className="type-h2 block"
                  style={{ fontWeight: weight, fontStretch: `${String(width)}%` }}
                >
                  Rakit
                </span>
                <span className="type-label block text-ink-muted">
                  bobot {weight}, lebar {width}
                </span>
              </li>
            )),
          )}
        </ul>
      </div>

      <div className="grid gap-4">
        <h3 className="type-h3">Fallback dan angka</h3>
        <div className="frame-grid">
          <div className="cut-plate outlined cut-md p-5">
            <p className="type-label text-ink-muted">Archivo, bobot 800, lebar 112</p>
            <p className="type-h3 mt-2" style={{ fontWeight: 800, fontStretch: '112%' }}>
              Dirakit sesuai kebutuhan
            </p>
          </div>
          <div className="cut-plate outlined cut-md p-5">
            <p className="type-label text-ink-muted">Fallback Arial, tanpa sumbu lebar</p>
            <p
              className="type-h3 mt-2"
              style={{ fontFamily: 'Arial, Helvetica, sans-serif', fontWeight: 800, fontStretch: '100%' }}
            >
              Dirakit sesuai kebutuhan
            </p>
          </div>
          <div className="cut-plate outlined cut-md p-5">
            <p className="type-label text-ink-muted">Angka tabular pada label harga</p>
            <p className="type-label mt-2" style={{ fontSize: 'var(--fs-lg)' }}>
              {formatRupiah(1_111_111)}
            </p>
            <p className="type-label" style={{ fontSize: 'var(--fs-lg)' }}>
              {formatRupiah(8_888_888)}
            </p>
          </div>
        </div>
        <p className="type-body text-ink-muted">
          Arial tidak memiliki sumbu lebar, sehingga selisih lebar pada judul mengembang tidak dapat
          dihapus oleh penyesuaian metrik. Selisih itu diukur dan dibatasi pada paket tinjauan.
        </p>
      </div>
    </BoardSection>
  );
}
