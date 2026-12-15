import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "StokNet | Hızlı Stok Giriş & Envanter Sistemi",
  description: "Barkod, OCR, Excel ve Google E-Tablolar entegreli mobil stok giriş sistemi",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "StokNet",
  },
  icons: {
    icon: "/icon-192.svg",
    apple: "/icon-192.svg",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
  themeColor: "#1e4b75",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr" className="bg-[#eff3f7]">
      <body
        suppressHydrationWarning
        className="bg-[#eff3f7] text-slate-900 min-h-dvh flex flex-col font-sans antialiased selection:bg-[#1e4b75]/20 selection:text-[#1e4b75]"
      >
        {children}
      </body>
    </html>
  );
}
