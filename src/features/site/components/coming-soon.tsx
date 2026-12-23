import { LogoAp } from '@/components/brand/logo-ap';
import { WhatsAppLink } from '@/components/site/whatsapp-link';
import { siteConfig, whatsappLink } from '@/config/site';

const inquiryMessage =
  'Halo Andika Putra Dev, saya ingin tanya harga dan paket yang cocok untuk kebutuhan saya.';

export function ComingSoon() {
  return (
    <main
      id="konten-utama"
      className="mx-auto flex min-h-dvh max-w-xl flex-col items-start justify-center gap-6 px-6 py-16"
    >
      <LogoAp className="h-16 w-auto" />
      <h1 className="type-h2">{siteConfig.name}</h1>
      <p className="text-ink-muted">
        Situs jasa pembuatan website dan aplikasi Android ini sedang disiapkan. Untuk bertanya soal
        kebutuhan Anda, hubungi lewat WhatsApp.
      </p>
      <WhatsAppLink href={whatsappLink(inquiryMessage)}>Tanya harga lewat WhatsApp</WhatsAppLink>
      <p className="text-sm text-ink-muted">{siteConfig.domicile}</p>
    </main>
  );
}
