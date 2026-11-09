import { Check, Globe, MessageCircle, Minus, Plus, Smartphone, Wrench, X } from 'lucide-react';
import { BoardSection } from './board-section';

const icons = [
  { name: 'MessageCircle', purpose: 'WhatsApp dan pesan', Icon: MessageCircle },
  { name: 'Plus', purpose: 'pasang modul', Icon: Plus },
  { name: 'Minus', purpose: 'lepas modul', Icon: Minus },
  { name: 'Check', purpose: 'termasuk dan berhasil', Icon: Check },
  { name: 'X', purpose: 'tidak termasuk dan tutup', Icon: X },
  { name: 'Smartphone', purpose: 'aplikasi Android', Icon: Smartphone },
  { name: 'Globe', purpose: 'website', Icon: Globe },
  { name: 'Wrench', purpose: 'bantuan koding', Icon: Wrench },
] as const;

export function IconsSection() {
  return (
    <BoardSection
      id="ikon"
      title="Ikon"
      intro="lucide-react dengan goresan 2 px, ujung persegi, dan siku runcing, diatur lewat kelas icon-sharp. Ikon dekoratif disembunyikan dari pembaca layar; ikon tombol tanpa teks wajib diberi nama."
    >
      <ul className="swatch-grid icon-grid">
        {icons.map(({ name, purpose, Icon }) => (
          <li key={name} className="cut-plate outlined cut-sm p-4">
            <Icon aria-hidden="true" className="icon-sharp size-6" />
            <p className="type-label mt-2">{name}</p>
            <p className="text-sm text-ink-muted">{purpose}</p>
          </li>
        ))}
      </ul>
    </BoardSection>
  );
}
