import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'StokNet | Nexa Enterprise Catalog Automation',
  description: 'Kasa POS sistemleri için hızlı katalog ve envanter otomasyonu',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  // userScalable kaldırıldı, WCAG AA zoom serbest bırakıldı
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="tr">
      <body className="antialiased tabular-nums">
        {children}
      </body>
    </html>
  );
}