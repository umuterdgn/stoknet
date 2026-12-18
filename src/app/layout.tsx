import type { Metadata, Viewport } from "next";
import "./globals.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
  themeColor: "#0A84FF",
  colorScheme: "dark",
};

export const metadata: Metadata = {
  title: "StokNet | Nexa Holding",
  description: "AI Destekli Envanter ve Katalog Otomasyonu",
  applicationName: "StokNet",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "StokNet",
  },
  icons: {
    icon: "/icon-192.svg",
    apple: "/icon-192.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr" className="dark bg-[#000000]" suppressHydrationWarning>
      <head>
        {/* FOUC önleme: dark zemin ve metin rengi ilk boyamadan önce yüklenir */}
        <style
          dangerouslySetInnerHTML={{
            __html:
              "html,body{background-color:#000000;color:#ffffff;color-scheme:dark;}",
          }}
        />
      </head>
      <body
        suppressHydrationWarning
        className="bg-[#000000] text-white antialiased selection:bg-[#0A84FF]/30 selection:text-white"
      >
        <main className="min-h-dvh">{children}</main>
      </body>
    </html>
  );
}
