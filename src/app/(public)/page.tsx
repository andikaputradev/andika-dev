import { MessageCircle } from 'lucide-react';
import { LogoAp } from '@/components/brand/logo-ap';
import { Button } from '@/components/ui/button';
import { siteConfig, whatsappLink } from '@/config/site';

const inquiryMessage =
  'Halo Andika Putra Dev, saya ingin tanya harga dan paket yang cocok untuk kebutuhan saya.';

export default function HomePage() {
  return (
    <main
      id="konten-utama"
      className="mx-auto flex min-h-dvh max-w-xl flex-col items-start justify-center gap-6 px-6 py-16"
    >
      <LogoAp className="h-16 w-auto" />
      <h1 className="text-3xl font-semibold tracking-tight">{siteConfig.name}</h1>
      <p className="text-muted-foreground">
        Situs jasa pembuatan website dan aplikasi Android ini sedang disiapkan. Untuk bertanya soal
        kebutuhan Anda, hubungi lewat WhatsApp.
      </p>
      <Button asChild size="lg">
        <a href={whatsappLink(inquiryMessage)} target="_blank" rel="noopener noreferrer">
          <MessageCircle aria-hidden="true" />
          Tanya harga lewat WhatsApp
        </a>
      </Button>
      <p className="text-sm text-muted-foreground">{siteConfig.domicile}</p>
    </main>
  );
}
