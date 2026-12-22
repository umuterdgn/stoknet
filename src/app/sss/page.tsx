import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight, HelpCircle, Layers } from "lucide-react";
import { FAQ_ITEMS } from "@/lib/landing-data";
import { FaqExplorer } from "@/components/FaqExplorer";
import { NewsletterSubscribeBox } from "@/components/NewsletterSubscribeBox";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://stoknet.vercel.app";

export const metadata: Metadata = {
  title: "Sık Sorulan Sorular (SSS) | StokNet Mobil Stok & Barkod SaaS",
  description:
    "StokNet telefonla stok sayımı, GS1 (290) barkod üretimi, hibrit Tesseract + Vision AI OCR, Excel & Google E-Tablolar senkronizasyonu ve fiyatlandırma hakkında sık sorulan sorular.",
  alternates: { canonical: "/sss" },
  openGraph: {
    title: "StokNet Sık Sorulan Sorular (SSS)",
    description:
      "StokNet hakkında merak edilen tüm teknik, güvenlik ve fiyatlandırma sorularının net yanıtları.",
    url: `${SITE_URL}/sss`,
    type: "website",
  },
};

export default function SssPage() {
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ_ITEMS.map((item) => ({
      "@type": "Question",
      name: item.qTr,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.aTr,
      },
    })),
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Ana Sayfa", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "Sık Sorulan Sorular", item: `${SITE_URL}/sss` },
    ],
  };

  return (
    <div className="min-h-dvh bg-[#eff3f7] text-slate-900 flex flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-[#1e4b75]"
            >
              <ArrowLeft className="w-4 h-4" />
              Ana Sayfa
            </Link>
            <span className="text-slate-300">|</span>
            <Link href="/sss" className="inline-flex items-center gap-1.5 font-extrabold text-[#1e4b75]">
              <Layers className="w-4 h-4" />
              StokNet SSS
            </Link>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/blog"
              className="hidden sm:inline-flex h-9 px-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold items-center"
            >
              Blog
            </Link>
            <Link
              href="/bulten"
              className="hidden sm:inline-flex h-9 px-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold items-center"
            >
              Bülten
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

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-8 sm:py-10 flex flex-col gap-8">
        <section className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#eef5fc] text-[#1e4b75] text-xs font-bold mb-3">
            <HelpCircle className="w-3.5 h-3.5" />
            {FAQ_ITEMS.length} Detaylı Yanıt · SEO & GEO Bilgi Merkezi
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 leading-tight">
            Sık Sorulan Sorular (SSS)
          </h1>
          <p className="text-sm sm:text-base text-slate-600 mt-3 leading-relaxed max-w-3xl">
            Telefonla stok sayımı, GS1 (290) barkod üretimi, yapay zeka + Tesseract OCR, Google
            E-Tablolar senkronizasyonu, çoklu personel yönetimi ve abonelik planları hakkında merak
            ettikleriniz.
          </p>
        </section>

        <FaqExplorer items={FAQ_ITEMS} />

        <NewsletterSubscribeBox compact />
      </main>
    </div>
  );
}
