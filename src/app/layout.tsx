import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'StokNet | Nexa Holding',
  description: 'Hızlı katalog ve envanter otomasyonu',
};

export default function RootLayout({
  children,
}:
  { children: React.ReactNode }) {
  return (
    <html lang="tr" className="dark">
      <body className="bg-[#000000] text-[#F3F4F6] antialiased min-h-screen selection:bg-cyan-500 selection:text-black">
        <main className="min-h-screen bg-[#0A0A0C]">
          {children}
        </main>
      </body>
    </html>
  );
}