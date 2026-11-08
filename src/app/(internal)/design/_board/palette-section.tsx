import { contrastBetween, evaluateContrast } from '@/lib/design/contrast-matrix';
import { formatRatio, oklchComponents, toHex } from '@/lib/design/color-format';
import {
  resolveToken,
  semanticTokenNames,
  type ThemeName,
  type TokenSheet,
} from '@/lib/design/css-tokens';
import { BoardSection } from './board-section';

const families = [
  { name: 'tinta', title: 'Tinta', role: 'teks, garis, dan permukaan tema gelap' },
  { name: 'semen', title: 'Semen', role: 'latar halaman dan permukaan tema terang' },
  { name: 'kobalt', title: 'Kobalt', role: 'aksi, tautan, dan garis tema gelap' },
  { name: 'kuning', title: 'Kuning', role: 'sinyal: WhatsApp, modul terpasang, cincin fokus' },
  { name: 'hijau', title: 'Hijau', role: 'status berhasil' },
  { name: 'merah', title: 'Merah', role: 'status galat' },
] as const;

const themeTitles: Readonly<Record<ThemeName, string>> = {
  light: 'Tema terang: kertas gambar di atas semen',
  dark: 'Tema gelap: cetak biru, lapisan permukaan bertingkat',
};

const referencePattern = /^var\(--(?<name>[\w-]+)\)$/u;

function stepsOf(sheet: TokenSheet, family: string): { token: string; value: string }[] {
  const pattern = new RegExp(`^--${family}-(\\d+)$`, 'u');
  return [...sheet.primitives.entries()]
    .flatMap(([name, value]) => {
      const step = pattern.exec(name)?.[1];
      return step === undefined ? [] : [{ token: name.slice(2), value, step: Number(step) }];
    })
    .sort((a, b) => a.step - b.step)
    .map(({ token, value }) => ({ token, value }));
}

function referenceName(raw: string | undefined): string {
  return referencePattern.exec(raw ?? '')?.groups?.name ?? (raw ?? 'tidak terdefinisi');
}

function SemanticPanel({ sheet, theme }: Readonly<{ sheet: TokenSheet; theme: ThemeName }>) {
  const scope = theme === 'light' ? sheet.light : sheet.dark;
  const titleId = `palet-semantik-${theme}`;
  return (
    <div data-theme={theme} role="group" aria-labelledby={titleId} className="theme-panel">
      <h4 id={titleId} className="type-label">
        {themeTitles[theme]}
      </h4>
      <ul className="token-list mt-4">
        {semanticTokenNames.map((token) => (
          <li key={token} className="token-row">
            <span
              className="swatch-chip"
              aria-hidden="true"
              style={{ backgroundColor: `var(--${token})` }}
            />
            <span>
              <span className="type-label block">{token}</span>
              <span className="block text-sm text-ink-muted">
                dari {referenceName(scope.get(`--${token}`))}, {toHex(resolveToken(sheet, theme, token))}
              </span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function ContrastTable({ sheet }: Readonly<{ sheet: TokenSheet }>) {
  const light = evaluateContrast(sheet, 'light');
  const dark = evaluateContrast(sheet, 'dark');
  const failing = [...light, ...dark].filter((result) => !result.passes).length;
  return (
    <div className="grid gap-3">
      <p className="type-body">
        {light.length} pasangan diuji pada setiap tema. Teks minimal 4,5; komponen antarmuka dan
        cincin fokus minimal 3. Pasangan di bawah ambang: {failing}.
      </p>
      <div
        className="table-scroll"
        role="region"
        aria-label="Matriks kontras dua tema"
        tabIndex={0}
      >
        <table className="spec-table">
          <caption>Rasio kontras WCAG 2.x yang dihitung dengan culori dari nilai token.</caption>
          <thead>
            <tr>
              <th scope="col">Pasangan</th>
              <th scope="col">Syarat</th>
              <th scope="col">Terang</th>
              <th scope="col">Gelap</th>
            </tr>
          </thead>
          <tbody>
            {light.map((result, index) => {
              const darkResult = dark[index];
              return (
                <tr key={`${result.foreground}-${result.background}`}>
                  <th scope="row">
                    {result.foreground} pada {result.background}
                  </th>
                  <td className="numeric">
                    {result.kind === 'teks' ? 'teks 4,5' : 'komponen 3'}
                  </td>
                  <td className="numeric">
                    {formatRatio(result.ratio)} {result.passes ? 'lulus' : 'gagal'}
                  </td>
                  <td className="numeric">
                    {darkResult === undefined
                      ? 'tidak ada'
                      : `${formatRatio(darkResult.ratio)} ${darkResult.passes ? 'lulus' : 'gagal'}`}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function PaletteSection({ sheet }: Readonly<{ sheet: TokenSheet }>) {
  const signalOnPageLight = contrastBetween(sheet, 'light', 'signal', 'page');
  const signalInkOnSignal = contrastBetween(sheet, 'light', 'signal-ink', 'signal');
  return (
    <BoardSection
      id="palet"
      title="Palet dan kontras"
      intro="Dua tema dirancang sebagai dua komposisi, bukan inversi. Terang: kertas gambar di atas semen dengan garis tinta. Gelap: cetak biru dengan permukaan berlapis dan garis biru muda. Kontras dihitung dari token yang sama dengan yang dipakai CSS."
    >
      <div className="grid gap-4">
        <h3 className="type-h3">Primitif (skala OKLCH)</h3>
        <div className="grid gap-6">
          {families.map(({ name, title, role }) => (
            <div key={name} className="grid gap-2">
              <p>
                <span className="type-label">{title}</span>
                <span className="text-ink-muted">, {role}</span>
              </p>
              <ul className="swatch-grid">
                {stepsOf(sheet, name).map(({ token, value }) => (
                  <li key={token}>
                    <span
                      className="swatch-chip"
                      aria-hidden="true"
                      style={{ backgroundColor: `var(--${token})` }}
                    />
                    <span className="type-label mt-1 block">{token}</span>
                    <span className="block text-sm text-ink-muted">{oklchComponents(value)}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <div className="grid gap-4">
        <h3 className="type-h3">Semantik per tema</h3>
        <div className="panel-grid">
          <SemanticPanel sheet={sheet} theme="light" />
          <SemanticPanel sheet={sheet} theme="dark" />
        </div>
        <p className="type-body text-ink-muted">
          Kuning pada Semen (terang) hanya {formatRatio(signalOnPageLight)}, sehingga kuning tidak
          pernah dipakai sebagai teks atau garis. Kuning selalu menjadi isi bidang yang membawa teks
          tinta ({formatRatio(signalInkOnSignal)}).
        </p>
      </div>

      <div className="grid gap-4">
        <h3 className="type-h3">Matriks kontras</h3>
        <ContrastTable sheet={sheet} />
      </div>
    </BoardSection>
  );
}
