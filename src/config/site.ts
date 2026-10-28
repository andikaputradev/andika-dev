export const siteConfig = {
  name: 'Andika Putra Dev',
  owner: 'Wahyu Andika Putra',
  domicile: 'Wonosobo, Jawa Tengah',
  locale: 'id-ID',
  description:
    'Jasa pembuatan website dan aplikasi Android, publikasi Play Store, dan bantuan koding untuk proyek pribadi dan bisnis.',
  contact: {
    whatsappNumber: '6287730139582',
    whatsappDisplay: '+62 877-3013-9582',
    email: 'wahyuandikaputra.co.id@gmail.com',
  },
} as const;

export function whatsappLink(message: string): string {
  return `https://wa.me/${siteConfig.contact.whatsappNumber}?text=${encodeURIComponent(message)}`;
}
