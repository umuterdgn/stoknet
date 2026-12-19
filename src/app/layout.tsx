import type { Metadata, Viewport } from "next";
import "./globals.css";
import { AppPreferencesProvider } from "@/lib/theme-lang";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://stoknet.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "StokNet | Telefonla Hızlı Stok Sayımı, Barkod, OCR & Google E-Tablolar SaaS",
    template: "%s | StokNet",
  },
  description:
    "El terminali olmadan cep telefonunuzla 3 saniyede stok girişi yapın. Yapay zeka etiket okuma (OCR), barkod okuma ve üretme (GS1-290), tek tıkla Excel & Google E-Tablolar senkronizasyonu ve etiket PDF yazdırma.",
  keywords: [
    "stok takip programı",
    "telefonla stok sayımı",
    "barkodlu stok programı",
    "hırdavat stok takip",
    "google e-tablolar stok programı",
    "excel stok sayım uygulaması",
    "yapay zeka etiket okuma ocr",
    "barkod üretme programı",
    "bulut depo yönetim sistemi",
    "mobile inventory management saas",
  ],
  authors: [{ name: "StokNet" }],
  creator: "StokNet",
  publisher: "StokNet",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "tr_TR",
    alternateLocale: ["en_US"],
    url: SITE_URL,
    siteName: "StokNet",
    title: "StokNet | El Terminali Yok — Telefonla Çek, 3 Saniyede Stoğa İşle",
    description:
      "Hırdavat, elektrik, yapı market ve depolar için 6 adımlı mobil stok girişi. Barkod + AI OCR + Excel + Google E-Tablolar + Etiket PDF tek yerde.",
    images: [
      {
        url: "/screens/screen-records.jpg",
        width: 720,
        height: 1600,
        alt: "StokNet Mobil Stok Giriş ve Kayıtlar Ekranı",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "StokNet | Telefonla 3 Saniyede Stok Girişi & Google E-Tablolar",
    description:
      "Barkod okut, etiketin fotoğrafını çek, yapay zeka doldursun, Excel ve Google E-Tablolar'a anında aktar.",
    images: ["/screens/screen-records.jpg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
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
