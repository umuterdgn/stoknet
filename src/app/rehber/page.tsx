import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  Layers,
  Clock,
  Sparkles,
  FileSpreadsheet,
  Barcode,
} from "lucide-react";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://stoknet.vercel.app";

export const metadata: Metadata = {
  title: "Stok Yönetimi Rehberi & Karşılaştırmalar (SEO & GEO Bilgi Merkezi)",
  description:
    "El terminali olmadan telefonla stok sayımı, barkodsuz ürünlere GS1 (290) barkod üretimi, Google E-Tablolar canlı stok senkronizasyonu ve barkod programı maliyet karşılaştırması.",
  alternates: {
    canonical: "/rehber",
  },
  openGraph: {
    title: "StokNet Rehber | Telefonla Stok Sayımı, Barkod Üretme & Google E-Tablolar",
    description:
      "Hırdavat, elektrik ve yapı market depoları için adım adım stok sayım rehberleri ve maliyet karşılaştırma tabloları.",
    url: `${SITE_URL}/rehber`,
    type: "article",
  },
};

export default function RehberPage() {
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Ana Sayfa", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "Stok Yönetimi Rehberi", item: `${SITE_URL}/rehber` },
    ],
  };

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: "El Terminali Olmadan Telefonla Stok Sayımı ve Google E-Tablolar Entegrasyonu Rehberi",
    description:
      "Hırdavat, elektrik ve depo işletmelerinin el terminali satın almadan cep telefonuyla 3 saniyede barkod okuma, yapay zeka OCR ve Google E-Tablolar senkronizasyonu yapma rehberi.",
    author: { "@type": "Organization", name: "StokNet" },
    publisher: { "@type": "Organization", name: "StokNet" },
    mainEntityOfPage: `${SITE_URL}/rehber`,
    inLanguage: "tr",
  };

  return (
    <div className="min-h-dvh bg-[#eff3f7] text-slate-900 flex flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />

      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-4 h-15 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-[#1e4b75]"
            >
              <ArrowLeft className="w-4 h-4" />
              Ana Sayfa
            </Link>
            <span className="text-slate-300">|</span>
            <Link href="/" className="inline-flex items-center gap-1.5 font-extrabold text-[#1e4b75]">
              <Layers className="w-4 h-4" />
              StokNet Rehber
            </Link>
          </div>
          <Link
            href="/login"
            className="h-9 px-4 rounded-xl bg-[#1e4b75] hover:bg-[#173c5e] text-white text-xs font-bold inline-flex items-center gap-1.5"
          >
            Giriş Yap
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-8 sm:py-12 flex flex-col gap-10">
        {/* Hero */}
        <section className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#eef5fc] text-[#1e4b75] text-xs font-bold mb-3">
            <BookOpen className="w-3.5 h-3.5" />
            Stok Yönetimi Bilgi Merkezi · 2026 Rehberi
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 leading-tight">
            El Terminali Olmadan Telefonla Stok Sayımı, GS1 Barkod Üretimi ve Google E-Tablolar Rehberi
          </h1>
          <p className="text-sm sm:text-base text-slate-600 mt-3 leading-relaxed max-w-3xl">
            Hırdavat, elektrik, yapı market ve yedek parça depolarında stok sayım süresini{" "}
            <strong>45 saniyeden 3 saniyeye</strong> indirmenin, barkodsuz ürünlere standart barkod
            atamanın ve ofisteki Google E-Tablonuzu canlı güncel tutmanın pratik rehberi.
          </p>

          {/* Quick Jump TOC */}
          <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap gap-2 text-xs font-bold">
            <a
              href="#telefonla-stok-sayimi"
              className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-[#eef5fc] text-slate-700 hover:text-[#1e4b75]"
            >
              1. Telefonla Stok Sayımı
            </a>
            <a
              href="#gs1-barkod-uretme"
              className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-[#eef5fc] text-slate-700 hover:text-[#1e4b75]"
            >
              2. Barkodsuz Ürüne GS1 (290) Barkod
            </a>
            <a
              href="#excel-google-sheets"
              className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-[#eef5fc] text-slate-700 hover:text-[#1e4b75]"
            >
              3. Excel & Google E-Tablolar Bağlantısı
            </a>
            <a
              href="#maliyet-tablosu"
              className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-[#eef5fc] text-slate-700 hover:text-[#1e4b75]"
            >
              4. Maliyet & Hız Tablosu
            </a>
          </div>
        </section>

        {/* Article 1 */}
        <article
          id="telefonla-stok-sayimi"
          className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs grid grid-cols-1 md:grid-cols-12 gap-6 items-center"
        >
          <div className="md:col-span-8 flex flex-col gap-3">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1e4b75]">
              <Sparkles className="w-4 h-4 text-amber-500" />
              BÖLÜM 1 · HIZLI SAYIM
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
              El Terminali Olmadan Cep Telefonuyla Stok Sayımı Nasıl Yapılır?
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Geleneksel depo sayımında personel raflardaki ürünleri kağıda yazar, akşam ise ofiste
              Excel&apos;e tek tek geçirir. Bu süreç hem <strong>%15&apos;e varan yazım hatasına</strong>{" "}
              hem de saatlerce zaman kaybına yol açar. StokNet ile tüm süreç 3 adıma iner:
            </p>
            <ol className="space-y-2 text-sm text-slate-700 list-decimal list-inside">
              <li>
                <strong>Barkod Tarama:</strong> Telefon kamerasını barkoda doğrultun; fener desteğiyle
                karanlık raflarda bile anında okunur.
              </li>
              <li>
                <strong>Yapay Zeka Etiket Okuma (Vision OCR):</strong> Kutunun fotoğrafını çekin;
                StokNet arka planı yoksayıp <strong>Marka, Ürün Adı ve Ölçü/Ebat</strong> bilgisini
                ~1 saniyede kutulara doldurur.
              </li>
              <li>
                <strong>Tek Elle Adet Girişi:</strong> +5, +10, +20, +50 butonlarıyla adedi girip{" "}
                <strong>KAYDET</strong>&apos;e basın.
              </li>
            </ol>
          </div>
          <div className="md:col-span-4 flex justify-center">
            <div className="w-48 rounded-[28px] border-[6px] border-slate-900 bg-slate-900 shadow-lg overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/screens/screen-ocr-form.jpg"
                alt="StokNet telefonla OCR marka ve ürün adı doldurma ekranı"
                className="w-full h-auto block"
              />
            </div>
          </div>
        </article>

        {/* Article 2 */}
        <article
          id="gs1-barkod-uretme"
          className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs grid grid-cols-1 md:grid-cols-12 gap-6 items-center"
        >
          <div className="md:col-span-4 flex justify-center order-2 md:order-1">
            <div className="w-48 rounded-[28px] border-[6px] border-slate-900 bg-slate-900 shadow-lg overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/screens/screen-barcode.jpg"
                alt="StokNet GS1 290 barkod üretme ve okuma ekranı"
                className="w-full h-auto block"
              />
            </div>
          </div>
          <div className="md:col-span-8 flex flex-col gap-3 order-1 md:order-2">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1e4b75]">
              <Barcode className="w-4 h-4 text-emerald-600" />
              BÖLÜM 2 · BARKODSUZ ÜRÜNLER
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
              Barkodu Olmayan Hırdavat ve Elektrik Ürünlerine GS1 (290) Barkod Üretme
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Fiber tel, soba borusu, açık vida, kablo veya özel parçalarda üretici barkodu bulunmaz.
              Uluslararası <strong>GS1 standardı</strong>, <strong>200–299</strong> arası önekleri
              mağaza içi (in-store) kullanım için ayırmıştır.
            </p>
            <ul className="space-y-2 text-sm text-slate-700">
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>
                  StokNet&apos;te <strong>Barkod Yok → Üret</strong> butonuna bastığınızda 290 önekli,
                  kontrol basamağı (check-digit) matematiksel olarak geçerli 13 haneli EAN-13 barkodu
                  anında atanır.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>
                  Kayıtlar sekmesindeki <strong>Etiket</strong> veya <strong>Etiket PDF</strong>{" "}
                  butonuyla tüm barkod okuyucuların okuyabildiği raf/ürün etiketlerini doğrudan PDF
                  olarak yazdırabilirsiniz.
                </span>
              </li>
            </ul>
          </div>
        </article>

        {/* Article 3 */}
        <article
          id="excel-google-sheets"
          className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs grid grid-cols-1 md:grid-cols-12 gap-6 items-center"
        >
          <div className="md:col-span-8 flex flex-col gap-3">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1e4b75]">
              <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
              BÖLÜM 3 · EXCEL & GOOGLE E-TABLOLAR
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
              Excel (.xlsx) İçe/Dışa Aktarma ve Google E-Tablolar Canlı Senkronizasyonu
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Mevcut muhasebe veya ön muhasebe düzeninizi bozmadan StokNet&apos;i mevcut Excel
              dosyalarınıza ve Google E-Tablolar&apos;a bağlayabilirsiniz:
            </p>
            <ul className="space-y-2 text-sm text-slate-700">
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>
                  <strong>Excel Yükle / İndir:</strong> Mevcut <code>.xlsx</code> veya <code>.csv</code>{" "}
                  listenizi tek tıkla firmanızın izole veritabanına yükleyin; sayım bitince güncel{" "}
                  <code>urunler.xlsx</code> dosyasını indirin.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>
                  <strong>Canlı Google E-Tablolar:</strong> Google E-Tablonuzu Sistem sekmesindeki
                  servis e-postasıyla Düzenleyici olarak paylaşın ve URL&apos;yi yapıştırın. Depoda
                  kaydedilen her ürün anında ofis bilgisayarınızdaki tabloya düşer.
                </span>
              </li>
            </ul>
          </div>
          <div className="md:col-span-4 flex justify-center">
            <div className="w-48 rounded-[28px] border-[6px] border-slate-900 bg-slate-900 shadow-lg overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/screens/screen-sheets.jpg"
                alt="StokNet Google E-Tablolar ve barkod öneki ayar ekranı"
                className="w-full h-auto block"
              />
            </div>
          </div>
        </article>

        {/* ROI & Cost Comparison Table */}
        <section
          id="maliyet-tablosu"
          className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs"
        >
          <div className="flex items-center gap-2 text-xs font-bold text-[#1e4b75] uppercase mb-2">
            <Clock className="w-4 h-4" />
            1.000 ÜRÜNLÜK DEPO SAYIMI KIYASLAMASI
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 mb-4">
            Hız ve Maliyet Karşılaştırma Tablosu
          </h2>

          <div className="overflow-x-auto rounded-2xl border border-slate-200">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="p-3.5 font-bold text-slate-700">Metrik</th>
                  <th className="p-3.5 font-extrabold bg-[#1e4b75] text-white">StokNet SaaS</th>
                  <th className="p-3.5 font-bold text-slate-700">El Terminali + ERP</th>
                  <th className="p-3.5 font-bold text-slate-700">Kağıt + Manuel Excel</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr>
                  <td className="p-3.5 font-semibold">1.000 Ürün Sayım Süresi</td>
                  <td className="p-3.5 font-bold text-[#1e4b75] bg-[#eef5fc]/60">~1,5 Saat</td>
                  <td className="p-3.5 text-slate-600">~6 Saat</td>
                  <td className="p-3.5 text-slate-600">~18–24 Saat</td>
                </tr>
                <tr>
                  <td className="p-3.5 font-semibold">Donanım Yatırımı (3 Personel)</td>
                  <td className="p-3.5 font-bold text-emerald-700 bg-[#eef5fc]/60">0 ₺</td>
                  <td className="p-3.5 text-slate-600">~75.000 ₺</td>
                  <td className="p-3.5 text-slate-600">0 ₺</td>
                </tr>
                <tr>
                  <td className="p-3.5 font-semibold">Yazım / Aktarım Hatası</td>
                  <td className="p-3.5 font-bold text-[#1e4b75] bg-[#eef5fc]/60">Minimum (AI OCR + Barkod)</td>
                  <td className="p-3.5 text-slate-600">Düşük (Sadece barkodlu ürünlerde)</td>
                  <td className="p-3.5 text-slate-600">Yüksek (%10–15)</td>
                </tr>
                <tr>
                  <td className="p-3.5 font-semibold">Eş Zamanlı Ekip Sayımı</td>
                  <td className="p-3.5 font-bold text-[#1e4b75] bg-[#eef5fc]/60">QR Kod ile Sınırsız Telefon</td>
                  <td className="p-3.5 text-slate-600">Terminal adedi ile sınırlı</td>
                  <td className="p-3.5 text-slate-600">Birleştirme zorluğu</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 pt-5 border-t border-slate-100">
            <p className="text-sm font-semibold text-slate-700">
              StokNet&apos;i kendi telefonunuzda hemen test etmek ister misiniz?
            </p>
            <Link
              href="/app?demo=1"
              className="h-11 px-6 rounded-xl bg-[#1f8f45] hover:bg-[#187638] text-white font-bold text-sm inline-flex items-center gap-2"
            >
              Canlı Demoyu Başlat
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
