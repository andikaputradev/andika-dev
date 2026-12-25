import { siteConfig } from '@/config/site';
import { themeColors } from '@/config/theme';
import { CONTACT_PATH } from '@/lib/routes';

const links = [
  ['/', 'Beranda'],
  ['/jasa', 'Daftar jasa'],
  ['/blog', 'Blog'],
  [CONTACT_PATH, 'Kontak'],
] as const;

export const goneHtml = `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Halaman sudah dihapus | ${siteConfig.name}</title>
<style>
:root{color-scheme:light;--latar:${themeColors.light};--tinta:${themeColors.dark}}
@media (prefers-color-scheme:dark){:root{color-scheme:dark;--latar:${themeColors.dark};--tinta:${themeColors.light}}}
body{margin:0;background:var(--latar);color:var(--tinta);font:1.125rem/1.6 system-ui,sans-serif}
main{max-width:40rem;margin:0 auto;padding:4rem 1.5rem}
h1{font-size:2rem;line-height:1.2}
ul{padding:0;list-style:none}
a{display:inline-flex;align-items:center;min-height:2.75rem;color:inherit}
</style>
</head>
<body>
<main>
<p>${siteConfig.name}</p>
<h1>Halaman ini sudah dihapus</h1>
<p>Isinya tidak kami terbitkan lagi dan tidak dipindahkan ke alamat lain. Lanjutkan dari salah satu halaman berikut.</p>
<ul>
${links.map(([href, label]) => `<li><a href="${href}">${label}</a></li>`).join('\n')}
</ul>
</main>
</body>
</html>
`;
