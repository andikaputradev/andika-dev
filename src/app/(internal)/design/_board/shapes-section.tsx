import { BoardSection } from './board-section';

export function ShapesSection() {
  return (
    <BoardSection
      id="bentuk"
      title="Bahasa bentuk"
      intro="Satu aturan untuk kapan menyudut dan kapan membulat. Wadah dan permukaan dipotong pada sudut tanda tangan; hanya ujung kanan Label AP yang membulat penuh, seperti gelembung huruf P pada logo."
    >
      <div className="grid gap-4">
        <h3 className="type-h3">Pelat</h3>
        <p className="type-body text-ink-muted">
          Dipotong pada sudut kiri atas dan kanan bawah; dua sudut lain tetap siku. Ukuran potongan
          mengikuti hierarki: besar untuk panel utama, sedang untuk kartu, kecil untuk chip.
        </p>
        <div className="frame-grid">
          <div className="cut-plate outlined cut-lg p-6">
            <p className="type-label">Panel utama, potongan besar</p>
          </div>
          <div className="cut-plate cut-md p-6">
            <p className="type-label">Tanpa garis, potongan sedang</p>
          </div>
          <div className="cut-plate outlined plate-raised cut-sm p-6">
            <p className="type-label">Terangkat, potongan kecil</p>
          </div>
        </div>
      </div>

      <div className="grid gap-4">
        <h3 className="type-h3">Modul dan Label AP</h3>
        <p className="type-body text-ink-muted">
          Modul berbentuk jajaran genjang, meniru palang A yang terpisah. Label AP berujung kiri
          miring dan ujung kanan bulat penuh, satu-satunya tempat radius penuh.
        </p>
        <div className="flex flex-wrap items-center gap-4">
          <span className="module-piece">Profil usaha</span>
          <span className="module-piece module-on">Katalog</span>
          <span className="module-piece module-ghost">Formulir</span>
          <span className="ap-tag">Terpasang</span>
          <span className="ap-tag">Menunggu</span>
        </div>
      </div>

      <div className="grid gap-4">
        <h3 className="type-h3">Slot, takik, dan rel</h3>
        <p className="type-body text-ink-muted">
          Slot adalah pelat cekung tanpa garis putus-putus. Takik berbentuk trapesium pada rel
          antarbagian menandai blok yang mengait ke blok berikutnya.
        </p>
        <div className="frame-grid">
          <div className="cut-plate plate-slot cut-md p-6">
            <p className="type-label text-ink-muted">Slot kosong</p>
            <span className="module-piece module-ghost mt-3">Katalog</span>
          </div>
          <div className="rail pt-6">
            <p className="type-label">Rel dengan takik</p>
            <p className="type-body text-ink-muted">Garis 2 px, takik dalam 6 px.</p>
          </div>
        </div>
      </div>

      <div className="grid gap-4">
        <h3 className="type-h3">Kedalaman: bayangan tinta tanpa blur</h3>
        <div className="frame-grid">
          <div className="cut-plate outlined cut-md p-6">
            <p className="type-label">Tingkat 0, datar</p>
          </div>
          <div className="cut-plate outlined cut-md ink-1 p-6">
            <p className="type-label">Tingkat 1, offset 2 px</p>
          </div>
          <div className="cut-plate outlined cut-md ink-2 p-6">
            <p className="type-label">Tingkat 2, offset 4 px</p>
          </div>
        </div>
      </div>

      <div className="grid gap-4">
        <h3 className="type-h3">Bingkai tangkapan layar</h3>
        <p className="type-body text-ink-muted">
          Pelat dengan empat lubang pemasangan dan pelat nama. Bingkai ini sengaja kosong: tangkapan
          layar proyek hanya dimasukkan bila terverifikasi dan berizin.
        </p>
        <figure className="cut-plate outlined cut-lg p-6">
          <div className="mounting-holes slot-well grid min-h-48 place-items-center p-8 text-center">
            <p className="type-body text-ink-muted">Tangkapan layar proyek berizin masuk di sini.</p>
          </div>
          <figcaption className="mt-4 flex flex-wrap items-center gap-3">
            <span className="ap-tag">Contoh bingkai</span>
            <span className="type-label">Judul proyek dan teknologi</span>
          </figcaption>
        </figure>
      </div>

      <div className="grid gap-4">
        <h3 className="type-h3">Tata letak asimetris dan papan berlubang</h3>
        <p className="type-body text-ink-muted">
          Teks 5 kolom dan bingkai 7 kolom yang naik 24 px dari garis dasar teks, menggantikan kisi
          kartu seragam. Titik papan berlubang (kontras sengaja rendah) hanya menjadi latar halaman
          ini.
        </p>
        <div className="grid grid-cols-4 gap-4 md:grid-cols-12">
          <div className="cut-plate outlined cut-md col-span-4 p-5 md:col-span-5">
            <p className="type-label">Teks, 5 kolom</p>
          </div>
          <div className="cut-plate outlined cut-lg ink-1 col-span-4 p-5 md:col-span-7 md:-translate-y-6">
            <p className="type-label">Bingkai, 7 kolom, naik 24 px</p>
          </div>
        </div>
      </div>
    </BoardSection>
  );
}
