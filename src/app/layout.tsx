import type { Metadata, Viewport } from "next";
import "./globals.css";
import { AppPreferencesProvider } from "@/lib/theme-lang";

export const metadata: Metadata = {
  title: "StokNet | Smart Inventory & Stock Entry",
  description: "Barcode, Vision OCR, Excel and Google Sheets inventory management SaaS",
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

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem("stoknet_theme_pref_v1")||"system";var d=t==="dark"||(t==="system"&&window.matchMedia("(prefers-color-scheme: dark)").matches);if(d){document.documentElement.classList.add("dark");document.documentElement.style.colorScheme="dark";}else{document.documentElement.classList.remove("dark");document.documentElement.style.colorScheme="light";}}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body
        suppressHydrationWarning
        className="min-h-dvh flex flex-col font-sans antialiased selection:bg-[#1e4b75]/20"
      >
        <AppPreferencesProvider>{children}</AppPreferencesProvider>
      </body>
    </html>
  );
}
