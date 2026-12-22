import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Layers, Newspaper } from "lucide-react";
import { NEWSLETTER_ISSUES } from "@/lib/newsletter-data";
import { NewsletterExplorer } from "@/components/NewsletterExplorer";
import { NewsletterSubscribeBox } from "@/components/NewsletterSubscribeBox";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://stoknet.vercel.app";

export const metadata: Metadata = {
  title: "StokNet Haber Bülteni | 105+ Haftalık Depo, Barkod & Envanter Sayısı",
  description:
    "Depo yöneticileri, hırdavat ve elektrik işletmeleri için 105+ yayınlanmış haftalık haber bülteni sayısı: saha ipuçları, maliyet analizleri, OCR & Google E-Tablolar tüyoları.",
  alternates: { canonical: "/bulten" },
  openGraph: {
    title: "StokNet Haber Bülteni Arşivi (105+ Sayı)",
    description:
      "Haftalık depo verimliliği, barkod, yapay zeka OCR ve maliyet analizi bülten arşivi.",
    url: `${SITE_URL}/bulten`,
    type: "website",
  },
};

export default function NewsletterIndexPage() {
  const collectionSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "StokNet Haftalık Depo & Envanter Haber Bülteni",
    description:
      "105+ yayınlanmış sayı ile mobil stok sayımı, barkod, yapay zeka OCR ve Google E-Tablolar haber bülteni arşivi.",
    url: `${SITE_URL}/bulten`,
    inLanguage: "tr",
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Ana Sayfa", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "Haber Bülteni", item: `${SITE_URL}/bulten` },
    ],
  };

  return (
    <div className="min-h-dvh bg-[#eff3f7] text-slate-900 flex flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-[#1e4b75]"
            >
              <ArrowLeft className="w-4 h-4" />
              Ana Sayfa
            </Link>
            <span className="text-slate-300">|</span>
            <Link href="/bulten" className="inline-flex items-center gap-1.5 font-extrabold text-[#1e4b75]">
              <Layers className="w-4 h-4" />
              Haber Bülteni
            </Link>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/blog"
              className="hidden sm:inline-flex h-9 px-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold items-center"
            >
              Blog (105+)
            </Link>
            <Link
              href="/sss"
              className="hidden sm:inline-flex h-9 px-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold items-center"
            >
              SSS
            </Link>
            <Link
              href="/app?demo=1"
              className="h-9 px-4 rounded-xl bg-[#1e4b75] hover:bg-[#173c5e] text-white text-xs font-bold inline-flex items-center gap-1.5"
            >
              Canlı Demo
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-8 sm:py-10 flex flex-col gap-8">
        <NewsletterSubscribeBox />

        <section className="flex flex-col gap-2">
          <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#1e4b75] uppercase tracking-wider">
            <Newspaper className="w-4 h-4" />
            Yayınlanmış Bülten Arşivi ({NEWSLETTER_ISSUES.length} Sayı)
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Tüm Haber Bülteni Sayıları
          </h1>
        </section>

        <NewsletterExplorer issues={NEWSLETTER_ISSUES} />
      </main>
    </div>
  );
}
