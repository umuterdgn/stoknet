import type { Metadata, Viewport } from "next";
import "./globals.css";

export const viewport: Viewport = {
  themeColor: "#0A84FF",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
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
    <html
      lang="tr"
      className="dark bg-[#000000]"
      style={{ backgroundColor: "#000000", colorScheme: "dark" }}
    >
      <head>
        <style>{`html,body{background-color:#000000;color:#FFFFFF;color-scheme:dark;}`}</style>
      </head>
      <body
        suppressHydrationWarning
        className="bg-[#000000] text-white antialiased selection:bg-[#0A84FF]/30 selection:text-white min-h-dvh flex flex-col"
        style={{ backgroundColor: "#000000" }}
      >
        <main className="min-h-screen flex flex-1 flex-col">{children}</main>
      </body>
    </html>
  );
}
