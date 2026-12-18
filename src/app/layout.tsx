import type { Metadata, Viewport } from "next";
import "./globals.css";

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

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
  themeColor: "#0A84FF",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="tr"
      className="dark"
      style={{ backgroundColor: "#000000", colorScheme: "dark" }}
    >
      <head>
        <meta name="color-scheme" content="dark" />
        <style>{`html,body{background-color:#000000;color:#ffffff;}`}</style>
      </head>
      <body className="bg-[#000000] text-white antialiased selection:bg-[#0A84FF]/30 selection:text-white">
        <main className="min-h-screen">{children}</main>
      </body>
    </html>
  );
}
