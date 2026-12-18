import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import "./globals.css";
import { LoadingSkeleton } from "@/components/ui/StateVisualizer";

export const metadata: Metadata = {
  title: "StokNet | Nexa Holding",
  description: "AI Destekli Envanter ve Katalog Otomasyonu",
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
    <html lang="tr" className="dark bg-[#000000]">
      <body
        suppressHydrationWarning
        className="bg-[#000000] text-white min-h-dvh flex flex-col font-sans antialiased selection:bg-[#0A84FF]/30 selection:text-white"
      >
        <Suspense fallback={<LoadingSkeleton />}>
          <div className="min-h-screen flex flex-col">{children}</div>
        </Suspense>
      </body>
    </html>
  );
}
