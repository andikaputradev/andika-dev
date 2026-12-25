import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { SiteLink } from '@/components/site/site-link';
import { WhatsAppLink } from '@/components/site/whatsapp-link';
import { whatsappLink } from '@/config/site';
import { getServices } from '@/features/services/public';

const message = 'Halo Andika Putra Dev, saya tidak menemukan halaman yang saya cari.';

export async function MissingContent() {
  const services = await getServices();
  return (
    <main id="konten-utama" className="shell band grid content-start gap-6">
      <h1 className="type-display">Halaman tidak ditemukan</h1>
      <p className="type-body">
        Alamat mungkin salah atau halamannya sudah pindah. Pilih salah satu jalur di bawah atau
        tanya lewat WhatsApp.
      </p>
      <ul>
        {[{ name: 'Beranda', path: '/' }, ...services].map(({ name, path }) => (
          <li key={path}>
            <SiteLink href={path} className="inline-flex min-h-11 items-center text-link underline">
              {name}
            </SiteLink>
          </li>
        ))}
      </ul>
      <p>
        <WhatsAppLink href={whatsappLink(message)}>Tanya lewat WhatsApp</WhatsAppLink>
      </p>
    </main>
  );
}

function Missing(): never {
  notFound();
}

export function MissingPage() {
  return (
    <Suspense fallback={<MissingContent />}>
      <Missing />
    </Suspense>
  );
}
