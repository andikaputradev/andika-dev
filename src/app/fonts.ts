import localFont from 'next/font/local';

export const archivo = localFont({
  src: '../assets/fonts/archivo-variable-latin-subset.woff2',
  variable: '--font-archivo',
  display: 'swap',
  weight: '400 800',
  style: 'normal',
  adjustFontFallback: 'Arial',
  declarations: [{ prop: 'font-stretch', value: '85% 112%' }],
  preload: true,
});
