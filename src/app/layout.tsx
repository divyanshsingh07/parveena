import type { Metadata } from 'next';
import localFont from 'next/font/local';
import './globals.css';

const display = localFont({ src: [{ path: '../fonts/playfair-display-latin-400-normal.woff2', weight: '400' }, { path: '../fonts/playfair-display-latin-700-normal.woff2', weight: '700' }], variable: '--font-display', display: 'swap' });
const body = localFont({ src: [{ path: '../fonts/plus-jakarta-sans-latin-400-normal.woff2', weight: '400' }, { path: '../fonts/plus-jakarta-sans-latin-700-normal.woff2', weight: '700' }], variable: '--font-body', display: 'swap' });
const hindi = localFont({ src: [{ path: '../fonts/noto-sans-devanagari-devanagari-400-normal.woff2', weight: '400' }, { path: '../fonts/noto-sans-devanagari-devanagari-700-normal.woff2', weight: '700' }], variable: '--font-hindi', display: 'swap' });

export const metadata: Metadata = {
  title: 'PRAVEENA HUB | Learn. Build. Grow.',
  description: 'Practical business guides, digital skills, and learning resources for your next big idea.',
  openGraph: { title: 'PRAVEENA HUB', description: 'Learn. Build. Grow.', type: 'website' },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" className={`${display.variable} ${body.variable} ${hindi.variable}`}><body>{children}</body></html>;
}
