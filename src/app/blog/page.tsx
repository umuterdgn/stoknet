import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight, BookOpen, Layers, Sparkles } from "lucide-react";
import { BLOG_POSTS } from "@/lib/blog-data";
import { BlogExplorer } from "@/components/BlogExplorer";
import { NewsletterSubscribeBox } from "@/components/NewsletterSubscribeBox";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://stoknet.vercel.app";

export const metadata: Metadata = {
  title: "StokNet Blog | 105+ Stok Sayımı, Barkod, OCR & Depo Yönetimi Rehberi",
  description:
    "Hırdavat, elektrik, yapı market, oto yedek parça ve e-ticaret depoları için 105+ kapsamlı stok sayımı, GS1 barkod üretimi, yapay zeka OCR ve Google E-Tablolar rehberi.",
  alternates: { canonical: "/blog" },
  openGraph: {
    title: "StokNet Blog | 105+ Stok & Envanter Yönetimi Rehberi",
    description:
      "Telefonla stok sayımı, GS1 290 barkod, AI OCR ve Google E-Tablolar hakkında 105+ güncel içerik.",
    url: `${SITE_URL}/blog`,
    type: "website",
  },
};

export default function BlogIndexPage() {
  const blogSchema = {
    "@context": "https://schema.org",
    "@type": "Blog",
    name: "StokNet Stok & Depo Yönetimi Blogu",
    description:
      "Mobil stok sayımı, GS1 barkod üretimi, yapay zeka OCR ve Google E-Tablolar entegrasyonu üzerine 105+ SEO ve GEO uyumlu rehber.",
    url: `${SITE_URL}/blog`,
    inLanguage: "tr",
    publisher: { "@type": "Organization", name: "StokNet", url: SITE_URL },
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Ana Sayfa", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "Blog", item: `${SITE_URL}/blog` },
    ],
  };

  return (
    <div className="min-h-dvh bg-[#eff3f7] text-slate-900 flex flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(blogSchema) }}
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
            <Link href="/blog" className="inline-flex items-center gap-1.5 font-extrabold text-[#1e4b75]">
              <Layers className="w-4 h-4" />
              StokNet Blog
            </Link>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/bulten"
              className="hidden sm:inline-flex h-9 px-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold items-center"
            >
              Haber Bülteni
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
        <section className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#eef5fc] text-[#1e4b75] text-xs font-bold mb-3">
            <BookOpen className="w-3.5 h-3.5" />
            {BLOG_POSTS.length} Kapsamlı İçerik · SEO & GEO Bilgi Kütüphanesi
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 leading-tight">
            Stok Sayımı, Barkod, Yapay Zeka OCR ve Depo Yönetimi Blogu
          </h1>
          <p className="text-sm sm:text-base text-slate-600 mt-3 leading-relaxed max-w-3xl">
            Hırdavat, elektrik, yapı market, oto yedek parça, tesisat ve e-ticaret depoları için
            el terminali maliyetini sıfırlayan saha rehberleri, GS1 barkod standartları ve Google
            E-Tablolar otomasyon makaleleri.
          </p>

          <div className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-xl">
            <Sparkles className="w-3.5 h-3.5" />
            Tüm makaleler yapay zeka arama motorları (GEO) ve Google SEO standartlarına uygun yapılandırılmış veri içerir.
          </div>
        </section>

        <BlogExplorer posts={BLOG_POSTS} />

        <NewsletterSubscribeBox />
      </main>
    </div>
  );
}
