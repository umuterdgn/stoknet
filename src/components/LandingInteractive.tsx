"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Camera,
  Barcode,
  FileSpreadsheet,
  Cloud,
  Tag,
  ShieldCheck,
  Check,
  X,
  ArrowRight,
  Sparkles,
  Zap,
  BookOpen,
  Newspaper,
  ChevronDown,
  Sun,
  Moon,
  Monitor,
  Globe,
  Layers,
  MapPin,
  Box,
  ScanBarcode,
} from "lucide-react";
import { useAppPreferences } from "@/lib/theme-lang";
import { FAQ_ITEMS } from "@/lib/landing-data";
import { BLOG_POSTS } from "@/lib/blog-data";
import { NEWSLETTER_ISSUES } from "@/lib/newsletter-data";
import { NewsletterSubscribeBox } from "@/components/NewsletterSubscribeBox";
import { AndroidDownloadSection } from "@/components/AndroidDownloadSection";

interface ScreenTourItem {
  id: string;
  step: string;
  titleTr: string;
  titleEn: string;
  descTr: string;
  descEn: string;
  bulletsTr: string[];
  bulletsEn: string[];
  image: string;
  altTr: string;
  altEn: string;
}

const SCREEN_TOUR: ScreenTourItem[] = [
  {
    id: "barcode",
    step: "01",
    titleTr: "Barkodu Okut veya Tek Tıkla Üret",
    titleEn: "Scan Barcode or Generate in One Tap",
    descTr:
      "Telefon kamerasını barkoda tutun, anında okusun. Ürünün barkodu yoksa 'Barkod Yok → Üret' ile standart GS1 (290) mağaza içi EAN-13 barkodu otomatik oluşturun.",
    descEn:
      "Point your phone camera at any barcode for instant capture. No barcode on the item? Generate a valid GS1 (290) in-store EAN-13 barcode in one tap.",
    bulletsTr: [
      "Canlı kamera + fener desteği (karanlık raflarda net okuma)",
      "Barkodsuz hırdavat/elektrik ürünlerine otomatik EAN-13 üretimi",
      "Kayıtlı barkod okunduğunda mevcut ürün bilgilerini anında tanıma",
    ],
    bulletsEn: [
      "Live camera with flashlight toggle for dim warehouse shelves",
      "Automatic GS1 EAN-13 generation for unbarcoded hardware items",
      "Instant product lookup when scanning an existing barcode",
    ],
    image: "/screens/screen-barcode.jpg",
    altTr: "StokNet 1. Barkod okuma ve üretme ekranı",
    altEn: "StokNet Step 1 Barcode scanning and generation screen",
  },
  {
    id: "ocr",
    step: "02",
    titleTr: "Etiketi Çek, Marka & Ürün Adı Kendi Dolsun",
    titleEn: "Snap the Label, Auto-Fill Brand & Product Name",
    descTr:
      "Klavyeden uzun uzun ürün adı yazma devri bitti. Kutuyu sarı çerçeveye alıp fotoğraf çekin; yapay zeka marka, ürün adı ve ölçü/ebat bilgisini 1 saniyede ayrıştırıp doldursun.",
    descEn:
      "Stop typing long product names on a mobile keyboard. Frame the box inside the yellow guide and snap — Vision AI extracts brand, product name, and dimensions in ~1 second.",
    bulletsTr: [
      "Arka planı yoksayar, sadece ürün etiketindeki yazıları okur",
      "Marka, ürün adı ve ölçü/ebat alanlarını ayrı ayrı doldurur",
      "İsterseniz aynı ekrandan ürüne gerçek fotoğraf ekler",
    ],
    bulletsEn: [
      "Ignores background clutter and focuses strictly on the product label",
      "Separates Brand, Product Name, and Size/Specs automatically",
      "Attaches a compressed product thumbnail right on the same screen",
    ],
    image: "/screens/screen-ocr-form.jpg",
    altTr: "StokNet 2. Marka ve Ürün Adı OCR ekranı",
    altEn: "StokNet Step 2 Brand and Product Name OCR screen",
  },
  {
    id: "stock",
    step: "03",
    titleTr: "Tek Elle Hızlı Stok Adedi Girişi",
    titleEn: "One-Handed Rapid Stock Counting",
    descTr:
      "Depoda ayakta sayım yaparken başparmakla kolayca kullanılacak dev - / + butonları ve +5, +10, +20, +50, +100 hızlı ekleme kısayolları.",
    descEn:
      "Built for standing warehouse counts with oversized - / + controls and +5, +10, +20, +50, +100 quick preset buttons.",
    bulletsTr: [
      "Eldivenle veya tek elle bile hatasız dokunma alanı",
      "Hızlı sayım presetleri (+5, +10, +20, +50, +100, Sıfırla)",
      "Sonraki adımda kategori, grup ve alış/satış fiyatı opsiyonel",
    ],
    bulletsEn: [
      "Large thumb-friendly targets for effortless one-handed entry",
      "Rapid count presets (+5, +10, +20, +50, +100, Reset)",
      "Optional category, group, and buy/sell pricing in the next steps",
    ],
    image: "/screens/screen-stock.jpg",
    altTr: "StokNet 3. Stok Adedi hızlı sayım ekranı",
    altEn: "StokNet Step 3 Rapid Stock Quantity screen",
  },
  {
    id: "records",
    step: "04",
    titleTr: "Anında Arama, Excel & Taranabilir Etiket PDF",
    titleEn: "Instant Search, Excel Export & Scannable Label PDF",
    descTr:
      "Tüm sayılan ürünler temiz kartlar halinde listelenir. Tek tıkla Excel (.xlsx) indirin, mevcut Excel listenizi yükleyin veya taranabilir barkod etiket PDF'i yazdırın.",
    descEn:
      "Every counted item appears in a clean searchable list. Download .xlsx Excel sheets, import existing spreadsheets, or print scannable barcode labels as PDF in one tap.",
    bulletsTr: [
      "Tek tıkla .xlsx Excel dışa aktarma ve Excel'den toplu içe aktarma",
      "Tek ürün veya tüm liste için taranabilir EAN-13 / Code128 Etiket PDF",
      "Her satıra dokunarak anında düzenleme ve işlem geçmişi takibi",
    ],
    bulletsEn: [
      "One-click .xlsx Excel export and bulk Excel import",
      "Scannable EAN-13 / Code128 PDF labels for single or bulk items",
      "Tap any record to edit immediately with full audit history",
    ],
    image: "/screens/screen-records.jpg",
    altTr: "StokNet Kayıtlar, Excel ve Etiket PDF ekranı",
    altEn: "StokNet Records, Excel and Label PDF screen",
  },
  {
    id: "sheets",
    step: "05",
    titleTr: "Google E-Tablolar Senkronu & QR ile Ekip Girişi",
    titleEn: "Google Sheets Sync & QR Team Onboarding",
    descTr:
      "Personeliniz uygulama mağazasından hiçbir şey indirmeden ekrandaki QR kodu okutup kendi PIN'i ile sayıma başlar. Kaydedilen her satır doğrudan firmanızın Google E-Tablosuna akar.",
    descEn:
      "Staff simply scan the QR code and sign in with their PIN — zero app store installs. Every saved product syncs straight to your company's Google Sheet.",
    bulletsTr: [
      "Her firmanın kendi izole veritabanı ve kendi Google E-Tablosu",
      "3 adımda servis hesabı paylaşımı ile canlı Google E-Tablolar bağlantısı",
      "Yönetici / Personel rolleri, PIN yetkilendirme ve canlı işlem logları",
    ],
    bulletsEn: [
      "Isolated database and dedicated Google Sheet per company",
      "3-step guided Google Sheets live sync setup",
      "Admin / Staff roles, PIN login, and real-time audit logs",
    ],
    image: "/screens/screen-qr.jpg",
    altTr: "StokNet QR Kod ile personel bağlantısı ve veri özeti ekranı",
    altEn: "StokNet QR Code team onboarding and data summary screen",
  },
];

const COMPARISON_ROWS = [
  {
    featureTr: "Başlangıç Donanım Maliyeti",
    featureEn: "Upfront Hardware Cost",
    stoknetTr: "0 ₺ (Mevcut cep telefonları)",
    stoknetEn: "$0 (Existing smartphones)",
    erpTr: "25.000 – 85.000 ₺ (El terminali)",
    erpEn: "$800 – $2,500 (Handheld scanners)",
    excelTr: "0 ₺",
    excelEn: "$0",
  },
  {
    featureTr: "Kurulum & Devreye Alma",
    featureEn: "Setup & Onboarding Time",
    stoknetTr: "2 Dakika (QR okut, başla)",
    stoknetEn: "2 Minutes (Scan QR & go)",
    erpTr: "2 – 6 Hafta",
    erpEn: "2 – 6 Weeks",
    excelTr: "1 Gün (Şablon hazırlama)",
    excelEn: "1 Day (Manual templates)",
  },
  {
    featureTr: "Fotoğraftan Marka & Ürün Adı (AI OCR)",
    featureEn: "Photo-to-Brand & Name (Vision AI OCR)",
    stoknetTr: "Var (~1 saniyede otomatik)",
    stoknetEn: "Yes (~1 sec auto-fill)",
    erpTr: "Yok (Elle giriş)",
    erpEn: "No (Manual typing)",
    excelTr: "Yok (Elle giriş)",
    excelEn: "No (Manual typing)",
  },
  {
    featureTr: "Barkodsuz Ürüne GS1 Barkod + Etiket PDF",
    featureEn: "GS1 Barcode Gen + Printable Label PDF",
    stoknetTr: "Dahili (Tek tıkla EAN-13)",
    stoknetEn: "Built-in (One-tap EAN-13)",
    erpTr: "Ek lisans / eklenti gerekir",
    erpEn: "Requires paid add-on",
    excelTr: "Yok",
    excelEn: "No",
  },
  {
    featureTr: "Google E-Tablolar & Excel (.xlsx)",
    featureEn: "Google Sheets & Excel (.xlsx)",
    stoknetTr: "Canlı Senkron + İçe/Dışa Aktar",
    stoknetEn: "Live Sync + Import/Export",
    erpTr: "Sadece dışa aktarma",
    erpEn: "Export only",
    excelTr: "Manuel kopyala-yapıştır",
    excelEn: "Manual copy-paste",
  },
  {
    featureTr: "Çoklu Personel & İşlem Logu",
    featureEn: "Multi-Staff PIN & Audit Logs",
    stoknetTr: "Var (Kimin ne girdiği anlık)",
    stoknetEn: "Yes (Real-time user audit)",
    erpTr: "Kullanıcı başına ek ücret",
    erpEn: "Per-seat extra fee",
    excelTr: "Yok (Dosya çakışması olur)",
    excelEn: "No (File conflicts)",
  },
  {
    featureTr: "Ortalama 1 Ürün Sayım Süresi",
    featureEn: "Average Time per Product Entry",
    stoknetTr: "3 – 5 saniye",
    stoknetEn: "3 – 5 seconds",
    erpTr: "15 – 25 saniye",
    erpEn: "15 – 25 seconds",
    excelTr: "45 – 90 saniye",
    excelEn: "45 – 90 seconds",
  },
];

export function LandingInteractive() {
  const { resolvedLang, themePref, setThemePref, langPref, setLangPref } = useAppPreferences();
  const isEn = resolvedLang === "en";
  const [activeScreenIdx, setActiveScreenIdx] = useState(0);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [previewMap3d, setPreviewMap3d] = useState(true);

  const activeScreen = SCREEN_TOUR[activeScreenIdx] || SCREEN_TOUR[0];

  return (
    <div className="min-h-dvh bg-[#eff3f7] text-slate-900 flex flex-col overflow-x-hidden">
      {/* =====================================================================
          STICKY MARKETING NAVBAR
          ===================================================================== */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-6xl mx-auto px-3 sm:px-4 h-16 flex items-center justify-between gap-2 sm:gap-3">
          {/* Brand Logo */}
          <Link href="/" className="flex items-center gap-2 shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/icon-192.svg"
              alt="StokNet Logo"
              className="w-9 h-9 rounded-xl shadow-xs shrink-0"
            />
            <div className="flex items-center">
              <span className="font-extrabold text-lg tracking-tight text-[#131e33] dark:text-white">
                stok<span className="text-[#16a34a] dark:text-emerald-400">net</span>
              </span>
              <span className="ml-1.5 px-1.5 py-0.5 rounded bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-400/30 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold align-middle hidden sm:inline">
                SaaS
              </span>
            </div>
          </Link>

          {/* Desktop Nav Links */}
          <nav className="hidden md:flex items-center gap-5 text-sm font-semibold text-slate-600">
            <a href="#android-indir" className="hover:text-[#1e4b75] transition-colors">
              {isEn ? "Android APK" : "Android İndir"}
            </a>
            <a href="#ekranlar" className="hover:text-[#1e4b75] transition-colors">
              {isEn ? "Screens" : "Ekranlar"}
            </a>
            <a href="#fiyatlandirma" className="hover:text-[#1e4b75] transition-colors">
              {isEn ? "Pricing" : "Fiyatlandırma"}
            </a>
            <Link href="/blog" className="hover:text-[#1e4b75] transition-colors inline-flex items-center gap-1">
              <BookOpen className="w-4 h-4" />
              Blog
            </Link>
            <Link href="/bulten" className="hover:text-[#1e4b75] transition-colors inline-flex items-center gap-1">
              <Newspaper className="w-4 h-4" />
              {isEn ? "Newsletter" : "Bülten"}
            </Link>
            <Link href="/sss" className="hover:text-[#1e4b75] transition-colors">
              {isEn ? "FAQ" : "SSS"}
            </Link>
          </nav>

          {/* Right Controls: Theme, Lang, Login, CTA */}
          <div className="flex items-center gap-2">
            {/* Compact Theme Cycle Button */}
            <button
              type="button"
              onClick={() =>
                setThemePref(
                  themePref === "system" ? "dark" : themePref === "dark" ? "light" : "system"
                )
              }
              title={isEn ? `Theme: ${themePref}` : `Tema: ${themePref}`}
              className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 cursor-pointer"
            >
              {themePref === "dark" ? (
                <Moon className="w-4 h-4" />
              ) : themePref === "light" ? (
                <Sun className="w-4 h-4" />
              ) : (
                <Monitor className="w-4 h-4" />
              )}
            </button>

            {/* Compact Lang Toggle */}
            <button
              type="button"
              onClick={() => setLangPref(isEn ? "tr" : "en")}
              title={isEn ? "Switch to Turkish" : "İngilizceye geç"}
              className="h-9 px-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5 text-[#1e4b75]" />
              {langPref === "auto" ? (isEn ? "EN" : "TR") : langPref.toUpperCase()}
            </button>

            <Link
              href="/login"
              className="hidden sm:inline-flex h-9 px-3.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-bold items-center"
            >
              {isEn ? "Sign In" : "Giriş Yap"}
            </Link>

            <Link
              href="/app?demo=1"
              className="h-9 px-4 rounded-xl bg-[#1e4b75] hover:bg-[#173c5e] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 shadow-xs transition-all"
            >
              {isEn ? "Try Free" : "Hemen Başla"}
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </header>

      {/* =====================================================================
          HERO SECTION (High-Conversion + Real 3-Phone Showcase)
          ===================================================================== */}
      <section className="relative overflow-hidden pt-10 pb-14 sm:pt-14 sm:pb-20">
        <div className="max-w-6xl mx-auto px-4 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Left Copy */}
          <div className="lg:col-span-6 flex flex-col gap-5">
            <div className="inline-flex items-center gap-2 self-start px-3 py-1 rounded-full bg-white border border-slate-200 shadow-2xs text-xs font-bold text-[#1e4b75]">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              {isEn
                ? "Vision AI OCR + Barcode + Excel & Google Sheets"
                : "Yapay Zeka OCR + Barkod + Excel & Google E-Tablolar"}
            </div>

            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-[1.12]">
              {isEn ? (
                <>
                  No Handheld Scanners.{" "}
                  <span className="text-[#1e4b75]">Snap with Your Phone,</span> Stock in 3 Seconds.
                </>
              ) : (
                <>
                  El Terminali Yok.{" "}
                  <span className="text-[#1e4b75]">Telefonla Çek,</span> 3 Saniyede Stoğa İşle.
                </>
              )}
            </h1>

            <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
              {isEn
                ? "Built for hardware stores, electrical wholesalers, and warehouses. Scan or generate GS1 barcodes, auto-fill brand & product name from a photo, and sync directly to Excel and Google Sheets."
                : "Hırdavat, elektrik, yapı market ve depolar için tasarlandı. Barkodu okutun veya tek tıkla üretin, etiketin fotoğrafını çekip marka/ürün adını yapay zekaya doldurtun, Excel ve Google E-Tablolar'a anında aktarın."}
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/app?demo=1"
                className="h-13 px-6 rounded-2xl bg-[#1f8f45] hover:bg-[#187638] text-white font-extrabold text-sm sm:text-base inline-flex items-center gap-2 shadow-md transition-all active:scale-[0.98]"
              >
                <Zap className="w-4 h-4" />
                {isEn ? "Launch Live Demo Now" : "Canlı Uygulamayı Hemen Dene"}
                <ArrowRight className="w-4 h-4" />
              </Link>

              <a
                href="#ekranlar"
                className="h-13 px-5 rounded-2xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 font-bold text-sm sm:text-base inline-flex items-center gap-2 transition-all"
              >
                <Camera className="w-4 h-4 text-[#1e4b75]" />
                {isEn ? "See Real Screens" : "Kullanım Ekranlarını Gör"}
              </a>

              <a
                href="#android-indir"
                className="h-13 px-5 rounded-2xl border border-emerald-600/35 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 font-bold text-sm sm:text-base inline-flex items-center gap-2 transition-all"
              >
                {isEn ? "Android APK" : "Android APK İndir"}
              </a>
            </div>

            {/* Key Value Metrics */}
            <div className="grid grid-cols-3 gap-3 pt-3 border-t border-slate-200/80">
              <div>
                <div className="text-xl sm:text-2xl font-extrabold text-[#1e4b75]">3 sn</div>
                <div className="text-xs text-slate-500">
                  {isEn ? "Avg. product entry" : "Ort. ürün girişi"}
                </div>
              </div>
              <div>
                <div className="text-xl sm:text-2xl font-extrabold text-emerald-700">0 ₺</div>
                <div className="text-xs text-slate-500">
                  {isEn ? "Hardware cost" : "El terminali maliyeti"}
                </div>
              </div>
              <div>
                <div className="text-xl sm:text-2xl font-extrabold text-slate-900">6 Adım</div>
                <div className="text-xs text-slate-500">
                  {isEn ? "Zero training needed" : "Eğitim gerektirmeyen akış"}
                </div>
              </div>
            </div>
          </div>

          {/* Right: 3-Phone Authentic Screenshot Composition */}
          <div className="lg:col-span-6 flex items-center justify-center relative py-4">
            <div className="relative flex items-center justify-center w-full max-w-lg">
              {/* Left Tilted Phone: Barcode Screen */}
              <div className="hidden sm:block w-44 -mr-8 -rotate-6 translate-y-6 rounded-[28px] border-[6px] border-slate-900 bg-slate-900 shadow-2xl overflow-hidden shrink-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/screens/screen-barcode.jpg"
                  alt={isEn ? "StokNet barcode scanning screen" : "StokNet barkod okuma ekranı"}
                  className="w-full h-auto block"
                />
              </div>

              {/* Center Hero Phone: OCR Brand & Product Screen */}
              <div className="relative z-10 w-56 sm:w-60 rounded-[32px] border-[7px] border-slate-900 bg-slate-900 shadow-[0_24px_60px_rgba(30,75,117,0.32)] overflow-hidden shrink-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/screens/screen-ocr-form.jpg"
                  alt={
                    isEn
                      ? "StokNet Vision AI brand and product name OCR screen"
                      : "StokNet yapay zeka marka ve ürün adı okuma ekranı"
                  }
                  className="w-full h-auto block"
                />
              </div>

              {/* Right Tilted Phone: Records + Excel + PDF Labels */}
              <div className="hidden sm:block w-44 -ml-8 rotate-6 translate-y-6 rounded-[28px] border-[6px] border-slate-900 bg-slate-900 shadow-2xl overflow-hidden shrink-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/screens/screen-records.jpg"
                  alt={
                    isEn
                      ? "StokNet inventory records Excel and PDF label screen"
                      : "StokNet kayıtlar Excel ve Etiket PDF ekranı"
                  }
                  className="w-full h-auto block"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          INTERACTIVE REAL SCREENSHOTS TOUR ("Kullanımı Bu Kadar Kolay")
          ===================================================================== */}
      <section id="ekranlar" className="py-14 sm:py-20 bg-white border-y border-slate-200/80">
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#1e4b75]">
              {isEn ? "Real Product Screenshots" : "Gerçek Uygulama Ekranları"}
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 mt-2">
              {isEn
                ? "So Simple Any Staff Member Masters It in 2 Minutes"
                : "Eğitim Gerektirmeyen, 2 Dakikada Öğrenilen Akış"}
            </h2>
            <p className="text-sm sm:text-base text-slate-600 mt-2">
              {isEn
                ? "Click each step below to inspect the actual StokNet mobile screens."
                : "Aşağıdaki adımlara tıklayarak StokNet'in gerçek telefon ekranlarını adım adım inceleyin."}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Step Selector List */}
            <div className="lg:col-span-7 flex flex-col gap-2.5">
              {SCREEN_TOUR.map((item, idx) => {
                const isActive = idx === activeScreenIdx;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveScreenIdx(idx)}
                    className={`w-full text-left p-4 rounded-2xl border transition-all cursor-pointer ${
                      isActive
                        ? "bg-[#eef5fc] border-[#1e4b75] shadow-xs"
                        : "bg-white border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <span
                        className={`w-8 h-8 rounded-xl font-mono text-xs font-extrabold flex items-center justify-center shrink-0 ${
                          isActive
                            ? "bg-[#1e4b75] text-white"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {item.step}
                      </span>
                      <div className="flex-1 min-w-0">
                        <div className="font-bold text-sm sm:text-base text-slate-900">
                          {isEn ? item.titleEn : item.titleTr}
                        </div>
                        {isActive && (
                          <div className="mt-2 flex flex-col gap-2">
                            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                              {isEn ? item.descEn : item.descTr}
                            </p>
                            <ul className="space-y-1.5 pt-1">
                              {(isEn ? item.bulletsEn : item.bulletsTr).map((b) => (
                                <li
                                  key={b}
                                  className="text-xs text-slate-700 flex items-start gap-2 font-medium"
                                >
                                  <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                                  <span>{b}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Active Real Phone Frame */}
            <div className="lg:col-span-5 flex flex-col items-center">
              <div className="w-64 sm:w-72 rounded-[36px] border-[8px] border-slate-900 bg-slate-900 shadow-2xl overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={activeScreen.image}
                  alt={isEn ? activeScreen.altEn : activeScreen.altTr}
                  className="w-full h-auto block"
                />
              </div>
              <p className="text-xs text-slate-500 mt-3 font-medium text-center">
                {isEn ? activeScreen.altEn : activeScreen.altTr}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          KURUMSAL 2D / 3D DEPO & REYON HARİTASI + BARKODLA NOKTA ATIŞI BULUCU
          ===================================================================== */}
      <section className="py-14 sm:py-20 bg-white border-b border-slate-200/80">
        <div className="max-w-6xl mx-auto px-4 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 flex flex-col gap-4">
            <span className="inline-flex items-center gap-1.5 self-start px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-extrabold">
              <MapPin className="w-3.5 h-3.5" />
              {isEn ? "Enterprise 2D / 3D Spatial WMS" : "Kurumsal 2D / 3D Depo & Reyon Haritası"}
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 leading-tight">
              {isEn
                ? "Pinpoint Any Product by Barcode in 2D / 3D"
                : "Barkodu Okut, Hangi Reyonda ve Kaçıncı Rafta Olduğunu Anında Gör"}
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              {isEn
                ? "Design your store aisles, shelves, pallet zones, drawers, or cold rooms with drag-and-drop right from your phone. Scan any barcode in Records or Map to see exact shelf location, entry date, and live stock."
                : "Sadece sayıp Excel'e atmaktan çok fazlası: Perakende mağaza, toptan satış deposu veya e-ticaret raflarınızı mobilden sürükle-bırak ile çizin. Ürün kaydederken reyon/raf/göz seçin; ararken kamerayla barkodu okutun, ürünün nerede olduğunu, stoğunu ve giriş tarihini nokta atışı görün."}
            </p>
            <ul className="space-y-2 text-xs sm:text-sm text-slate-700 font-medium">
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>
                  {isEn
                    ? "Mobile drag-and-drop layout builder for aisles, shelves, pallets, drawers & cold rooms"
                    : "Mobilden sürükle-bırak, döndür ve tek tıkla çoğalt: Reyon, Raf, Palet, Vitrin, Çekmece, Soğuk Hava"}
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>
                  {isEn
                    ? "Camera barcode search in both Records and Map with instant shelf pinpoint"
                    : "Kayıtlar ve Harita aramasında canlı barkod okuyucu — barkodu okut, 3D rafta yerini gör"}
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>
                  {isEn
                    ? "Critical stock alerts, 1-tap +1/-1 stock control, and full movement history"
                    : "Kritik stok uyarısı, haritadan/kayıtlardan -1/+1 stok kontrolü ve canlı hareket günlüğü"}
                </span>
              </li>
            </ul>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/app?demo=1"
                className="h-11 px-5 rounded-xl bg-[#1e4b75] hover:bg-[#173c5e] text-white font-bold text-xs sm:text-sm inline-flex items-center gap-2 shadow-xs"
              >
                <ScanBarcode className="w-4 h-4 text-amber-300" />
                {isEn ? "Test 2D/3D Map in Live Demo" : "2D/3D Haritayı Canlı Demoda Dene"}
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Interactive Mini 2D/3D Map Preview Card */}
          <div className="lg:col-span-6">
            <div className="rounded-3xl border border-slate-200 bg-slate-50 p-4 sm:p-5 shadow-md flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-extrabold text-[#1e4b75]">
                  <Layers className="w-4 h-4" />
                  <span>{previewMap3d ? "3D İzometrik Görünüm" : "2D Kuşbakışı Plan"}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setPreviewMap3d((v) => !v)}
                  className="px-3 py-1.5 rounded-xl bg-[#1e4b75] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Box className="w-3.5 h-3.5" />
                  {previewMap3d ? "2D'ye Geç" : "3D'ye Geç"}
                </button>
              </div>

              <div
                className="relative w-full rounded-2xl border border-slate-200 bg-slate-100/90 dark:bg-slate-900 overflow-hidden py-8 px-3"
                style={{
                  backgroundImage:
                    "radial-gradient(circle at 1px 1px, rgba(148,163,184,0.35) 1px, transparent 0)",
                  backgroundSize: "14px 14px",
                }}
              >
                <div
                  className="relative mx-auto transition-transform duration-500"
                  style={{
                    width: "100%",
                    maxWidth: "420px",
                    aspectRatio: "12 / 7",
                    transform: previewMap3d
                      ? "perspective(900px) rotateX(48deg) rotateZ(-26deg) scale(0.86)"
                      : "none",
                  }}
                >
                  {[
                    { kod: "A-01", ad: "Elektrik Reyonu", x: 0, y: 0, w: 4, h: 2, bg: "#1e4b75", info: "4 Raf · 128 adet", pin: true },
                    { kod: "B-01", ad: "Hırdavat Rafı", x: 4, y: 0, w: 4, h: 2, bg: "#0f766e", info: "5 Raf · 340 adet", pin: false },
                    { kod: "C-01", ad: "Kilit Çekmece", x: 8, y: 0, w: 4, h: 2, bg: "#b45309", info: "3 Raf · 96 adet", pin: false },
                    { kod: "P-01", ad: "Boya Palet Alanı", x: 0, y: 3, w: 6, h: 3, bg: "#6d28d9", info: "2 Kat · 210 adet", pin: false },
                    { kod: "D-01", ad: "Yedek Depo", x: 6, y: 3, w: 6, h: 3, bg: "#334155", info: "4 Raf · 480 adet", pin: false },
                  ].map((z) => (
                    <div
                      key={z.kod}
                      style={{
                        position: "absolute",
                        left: `${(z.x / 12) * 100}%`,
                        top: `${(z.y / 7) * 100}%`,
                        width: `${(z.w / 12) * 100}%`,
                        height: `${(z.h / 7) * 100}%`,
                        padding: "3px",
                      }}
                    >
                      <div
                        style={{
                          backgroundColor: z.bg,
                          boxShadow: previewMap3d
                            ? "10px 14px 0px rgba(15,23,42,0.32)"
                            : undefined,
                        }}
                        className={`w-full h-full rounded-xl p-2 text-white flex flex-col justify-between ${
                          z.pin ? "ring-2 ring-amber-400" : ""
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-[10px] font-extrabold bg-black/25 px-1.5 py-0.5 rounded">
                            {z.kod}
                          </span>
                          {z.pin && (
                            <span className="px-1 py-0.5 rounded bg-amber-400 text-slate-950 text-[9px] font-black">
                              📍 Raf 3
                            </span>
                          )}
                        </div>
                        <div>
                          <div className="text-[10px] font-bold truncate">{z.ad}</div>
                          <div className="text-[9px] text-white/80 truncate">{z.info}</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-xl bg-white border border-slate-200 px-3 py-2 flex items-center justify-between gap-2 text-xs">
                <span className="font-bold text-slate-800 truncate">
                  📍 Cata 50W LED Projektör · A-01 · Raf 3 · Göz 2
                </span>
                <span className="px-2 py-0.5 rounded-full bg-red-100 text-red-700 font-bold text-[10px] shrink-0">
                  Kritik: 4 adet
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          6 CORE FEATURES GRID (Sales & Benefits)
          ===================================================================== */}
      <section className="py-14 sm:py-20">
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              {isEn
                ? "Everything Your Warehouse Needs in One Pocket App"
                : "Deponuzun İhtiyacı Olan Her Şey Tek Uygulamada"}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              {
                icon: Barcode,
                titleTr: "Barkod Okuma + GS1 Üretme",
                titleEn: "Barcode Scan + GS1 Generator",
                descTr:
                  "Kamerayla anında EAN-13/Code128 okuyun; barkodsuz ürünlere tek tıkla 290 önekli barkod atayın.",
                descEn:
                  "Scan EAN-13/Code128 instantly or generate valid 290-prefixed store barcodes for unbarcoded items.",
              },
              {
                icon: Sparkles,
                titleTr: "Yapay Zeka Etiket Okuma (OCR)",
                titleEn: "Vision AI Label Reader (OCR)",
                descTr:
                  "Kutu veya ürün etiketini çekin; marka, model ve ölçü bilgileri otomatik ayrıştırılıp kutulara yazılsın.",
                descEn:
                  "Snap a photo of any product box to auto-extract Brand, Product Name, and Size/Specs in ~1 second.",
              },
              {
                icon: FileSpreadsheet,
                titleTr: "Excel (.xlsx) İçe & Dışa Aktarma",
                titleEn: "Excel (.xlsx) Import & Export",
                descTr:
                  "Mevcut Excel stok listenizi saniyeler içinde içeri yükleyin, güncel sayımı tek tıkla .xlsx indirin.",
                descEn:
                  "Bulk-import your existing .xlsx / .csv inventory list or download updated counts anytime.",
              },
              {
                icon: Cloud,
                titleTr: "Canlı Google E-Tablolar Senkronu",
                titleEn: "Live Google Sheets Sync",
                descTr:
                  "3 adımda kendi Google E-Tablonuzu bağlayın; depoda kaydedilen her ürün ofisteki tabloya anında düşsün.",
                descEn:
                  "Connect your Google Sheet in 3 steps so every warehouse entry updates your office spreadsheet live.",
              },
              {
                icon: Tag,
                titleTr: "Taranabilir Barkod Etiket PDF",
                titleEn: "Scannable Barcode Labels PDF",
                descTr:
                  "Tek ürün veya tüm raf için taranabilir barkod, ürün adı ve fiyat içeren etiket PDF çıktısı alın.",
                descEn:
                  "Generate print-ready PDF sticker sheets with scannable barcodes, product names, and prices.",
              },
              {
                icon: ShieldCheck,
                titleTr: "Çoklu Firma SaaS & Süper Admin",
                titleEn: "Multi-Tenant SaaS & Super Admin",
                descTr:
                  "Her firmanın kendi izole veritabanı, kendi giriş PIN'leri ve QR linki. Süper Admin'den tam kontrol.",
                descEn:
                  "Isolated database, PIN logins, and QR onboarding per company with centralized Super Admin control.",
              },
            ].map((f) => {
              const Icon = f.icon;
              return (
                <div
                  key={f.titleTr}
                  className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs flex flex-col gap-2.5"
                >
                  <div className="w-10 h-10 rounded-xl bg-[#eef5fc] text-[#1e4b75] flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-bold text-base text-slate-900">
                    {isEn ? f.titleEn : f.titleTr}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {isEn ? f.descEn : f.descTr}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* =====================================================================
          SEO & GEO COMPARISON TABLE ("StokNet vs. Geleneksel Yöntemler")
          ===================================================================== */}
      <section id="karsilastirma" className="py-14 sm:py-20 bg-white border-y border-slate-200/80">
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-700">
              {isEn ? "Side-by-Side Comparison" : "Net Karşılaştırma Tablosu"}
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2">
              {isEn
                ? "StokNet vs. Handheld ERP vs. Manual Excel"
                : "StokNet vs. El Terminali ERP vs. Manuel Excel"}
            </h2>
            <p className="text-sm text-slate-600 mt-2">
              {isEn
                ? "See why hardware stores and warehouses switch from costly scanners and slow spreadsheets to StokNet."
                : "İşletmelerin neden yüksek maliyetli el terminallerini ve hata dolu Excel tablolarını bırakıp StokNet'e geçtiğini görün."}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200">
                    <th className="p-4 font-bold text-slate-700">
                      {isEn ? "Criteria" : "Özellik / Kriter"}
                    </th>
                    <th className="p-4 font-extrabold text-white bg-[#1e4b75]">StokNet SaaS</th>
                    <th className="p-4 font-bold text-slate-700">
                      {isEn ? "Handheld + Desktop ERP" : "El Terminali + Masaüstü ERP"}
                    </th>
                    <th className="p-4 font-bold text-slate-700">
                      {isEn ? "Paper / Manual Excel" : "Kağıt Defter / Manuel Excel"}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {COMPARISON_ROWS.map((row) => (
                    <tr key={row.featureTr} className="hover:bg-slate-50/70">
                      <td className="p-4 font-semibold text-slate-900">
                        {isEn ? row.featureEn : row.featureTr}
                      </td>
                      <td className="p-4 font-bold text-[#1e4b75] bg-[#eef5fc]/60">
                        <span className="inline-flex items-center gap-1.5">
                          <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                          {isEn ? row.stoknetEn : row.stoknetTr}
                        </span>
                      </td>
                      <td className="p-4 text-slate-600">{isEn ? row.erpEn : row.erpTr}</td>
                      <td className="p-4 text-slate-500">
                        <span className="inline-flex items-center gap-1.5">
                          <X className="w-3.5 h-3.5 text-red-400 shrink-0" />
                          {isEn ? row.excelEn : row.excelTr}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          PRICING PLANS (Matching real SaaS tiers)
          ===================================================================== */}
      <section id="fiyatlandirma" className="py-14 sm:py-20">
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              {isEn ? "Simple, Transparent SaaS Plans" : "Her Ölçekten Depo İçin Net Paketler"}
            </h2>
            <p className="text-sm text-slate-600 mt-2">
              {isEn
                ? "Start free with zero hardware investment. Upgrade anytime from the Super Admin panel."
                : "Donanım maliyeti olmadan hemen başlayın. İşiniz büyüdükçe tek tıkla üst pakete geçin."}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              {
                nameTr: "Başlangıç",
                nameEn: "Starter",
                priceTr: "Ücretsiz Deneme",
                priceEn: "Free Trial",
                subTr: "Küçük dükkanlar & ilk sayım için",
                subEn: "For small shops & initial counts",
                featured: false,
                perksTr: [
                  "250 ürün kaydı limiti",
                  "2 personel hesabı (PIN ile giriş)",
                  "Barkod okuma & GS1 (290) üretme",
                  "Excel (.xlsx) içe & dışa aktarma",
                  "Etiket PDF yazdırma",
                ],
                perksEn: [
                  "Up to 250 product records",
                  "2 staff accounts (PIN login)",
                  "Barcode scanning & GS1 (290) generator",
                  "Excel (.xlsx) import & export",
                  "Printable Barcode Label PDF",
                ],
              },
              {
                nameTr: "Profesyonel",
                nameEn: "Professional",
                priceTr: "En Popüler",
                priceEn: "Most Popular",
                subTr: "Aktif hırdavat, elektrik & yapı marketler",
                subEn: "For busy hardware & electrical stores",
                featured: true,
                perksTr: [
                  "5.000 ürün kaydı + izole firma DB",
                  "2D/3D Reyon & Raf Haritası + Nokta Atışı Bulucu",
                  "Canlı Google E-Tablolar senkronizasyonu",
                  "Yapay Zeka (Vision AI) + Tesseract OCR",
                  "10 personel hesabı + canlı stok hareketleri",
                ],
                perksEn: [
                  "5,000 product records + isolated company DB",
                  "2D/3D Warehouse & Aisle Map + Pinpoint Finder",
                  "Live Google Sheets automatic sync",
                  "Vision AI + Tesseract hybrid label OCR",
                  "10 staff accounts + live stock movements",
                ],
              },
              {
                nameTr: "Kurumsal",
                nameEn: "Enterprise",
                priceTr: "Sınırsız",
                priceEn: "Unlimited",
                subTr: "Çok şubeli depolar & toptancılar",
                subEn: "For multi-branch warehouses & wholesalers",
                featured: false,
                perksTr: [
                  "Sınırsız ürün, reyon, palet ve depo alanı",
                  "2D/3D İzometrik Harita + Kritik Stok & Hareket Takibi",
                  "100 personel hesabı & şube izolasyonu",
                  "Süper Admin merkezi yönetim + JSON yedek",
                  "Öncelikli kurulum ve özel destek",
                ],
                perksEn: [
                  "Unlimited products, aisles, pallets & zones",
                  "2D/3D Isometric Map + Critical Stock & Movements",
                  "100 staff accounts & branch isolation",
                  "Centralized Super Admin + JSON backup",
                  "Priority onboarding & dedicated support",
                ],
              },
            ].map((plan) => (
              <div
                key={plan.nameTr}
                className={`rounded-2xl p-6 flex flex-col justify-between gap-5 ${
                  plan.featured
                    ? "bg-[#1e4b75] text-white shadow-xl ring-2 ring-amber-400"
                    : "bg-white border border-slate-200 text-slate-900 shadow-xs"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-extrabold text-lg">
                      {isEn ? plan.nameEn : plan.nameTr}
                    </h3>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                        plan.featured
                          ? "bg-amber-400 text-slate-950"
                          : "bg-slate-100 text-slate-700"
                      }`}
                    >
                      {isEn ? plan.priceEn : plan.priceTr}
                    </span>
                  </div>
                  <p
                    className={`text-xs mt-1.5 ${
                      plan.featured ? "text-white/80" : "text-slate-500"
                    }`}
                  >
                    {isEn ? plan.subEn : plan.subTr}
                  </p>

                  <ul className="mt-5 space-y-2.5">
                    {(isEn ? plan.perksEn : plan.perksTr).map((perk) => (
                      <li key={perk} className="text-xs sm:text-sm flex items-start gap-2">
                        <Check
                          className={`w-4 h-4 shrink-0 mt-0.5 ${
                            plan.featured ? "text-amber-300" : "text-emerald-600"
                          }`}
                        />
                        <span>{perk}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  href="/app?demo=1"
                  className={`w-full h-11 rounded-xl font-bold text-sm flex items-center justify-center gap-1.5 transition-all ${
                    plan.featured
                      ? "bg-amber-400 hover:bg-amber-300 text-slate-950"
                      : "bg-[#1e4b75] hover:bg-[#173c5e] text-white"
                  }`}
                >
                  {isEn ? "Start Now" : "Hemen Başla"}
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          FAQ SECTION (GEO / AI Answer Engine Optimized)
          ===================================================================== */}
      <section id="sss" className="py-14 sm:py-20 bg-white border-y border-slate-200/80">
        <div className="max-w-3xl mx-auto px-4">
          <div className="text-center mb-8">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              {isEn ? "Frequently Asked Questions" : "Sık Sorulan Sorular"}
            </h2>
          </div>

          <div className="flex flex-col gap-2.5">
            {FAQ_ITEMS.slice(0, 6).map((item, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div
                  key={item.qTr}
                  className="rounded-2xl border border-slate-200 bg-white overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                    className="w-full p-4 text-left flex items-center justify-between gap-3 font-bold text-sm sm:text-base text-slate-900 cursor-pointer"
                  >
                    <span>{isEn ? item.qEn : item.qTr}</span>
                    <ChevronDown
                      className={`w-5 h-5 text-slate-400 shrink-0 transition-transform ${
                        isOpen ? "rotate-180 text-[#1e4b75]" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-4 pb-4 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                      {isEn ? item.aEn : item.aTr}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="mt-6 text-center">
            <Link
              href="/sss"
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs sm:text-sm font-bold"
            >
              {isEn ? `View All ${FAQ_ITEMS.length} FAQs` : `Tüm ${FAQ_ITEMS.length} Soruyu Gör`}
              <ArrowRight className="w-4 h-4 text-[#1e4b75]" />
            </Link>
          </div>
        </div>
      </section>

      {/* =====================================================================
          BLOG (105+) & NEWSLETTER (105+) SHOWCASE + SUBSCRIBE BOX
          ===================================================================== */}
      <section className="py-14 sm:py-20">
        <div className="max-w-6xl mx-auto px-4 flex flex-col gap-10">
          {/* Latest Blog Posts */}
          <div className="flex flex-col gap-5">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#1e4b75] uppercase tracking-wider">
                  <BookOpen className="w-4 h-4" />
                  {isEn ? `Blog (${BLOG_POSTS.length} Guides)` : `StokNet Blog (${BLOG_POSTS.length} Rehber)`}
                </div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-1">
                  {isEn
                    ? "Latest Inventory, Barcode & AI OCR Articles"
                    : "Öne Çıkan Stok Sayımı, Barkod & AI OCR Yazıları"}
                </h2>
              </div>
              <Link
                href="/blog"
                className="h-10 px-4 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 font-bold text-xs inline-flex items-center gap-1.5"
              >
                {isEn ? "All Blog Posts" : "Tüm 105+ Yazıyı Gör"}
                <ArrowRight className="w-3.5 h-3.5 text-[#1e4b75]" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {BLOG_POSTS.slice(0, 3).map((post) => (
                <Link
                  key={post.slug}
                  href={`/blog/${post.slug}`}
                  className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs hover:border-[#1e4b75]/50 hover:shadow-md transition-all flex flex-col justify-between gap-3"
                >
                  <div className="flex flex-col gap-2">
                    <span className="self-start px-2.5 py-0.5 rounded-full bg-[#eef5fc] text-[#1e4b75] text-[11px] font-bold">
                      {post.category}
                    </span>
                    <h3 className="font-extrabold text-sm sm:text-base text-slate-900 leading-snug">
                      {post.title}
                    </h3>
                    <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed">
                      {post.excerpt}
                    </p>
                  </div>
                  <span className="text-xs font-bold text-[#1e4b75] inline-flex items-center gap-1">
                    {isEn ? "Read article" : "Yazıyı Oku"} <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </Link>
              ))}
            </div>
          </div>

          {/* Latest Newsletter Issues + Subscribe Box */}
          <div className="flex flex-col gap-5">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-amber-700 uppercase tracking-wider">
                  <Newspaper className="w-4 h-4" />
                  {isEn
                    ? `Weekly Newsletter (${NEWSLETTER_ISSUES.length} Issues)`
                    : `Haber Bülteni (${NEWSLETTER_ISSUES.length} Sayı)`}
                </div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-1">
                  {isEn ? "Latest Warehouse & Inventory Issues" : "Son Yayınlanan Haber Bülteni Sayıları"}
                </h2>
              </div>
              <Link
                href="/bulten"
                className="h-10 px-4 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 font-bold text-xs inline-flex items-center gap-1.5"
              >
                {isEn ? "All Newsletter Issues" : "Tüm 105+ Sayıyı Gör"}
                <ArrowRight className="w-3.5 h-3.5 text-[#1e4b75]" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {NEWSLETTER_ISSUES.slice(0, 3).map((issue) => (
                <Link
                  key={issue.slug}
                  href={`/bulten/${issue.slug}`}
                  className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs hover:border-[#1e4b75]/50 hover:shadow-md transition-all flex flex-col justify-between gap-3"
                >
                  <div className="flex flex-col gap-2">
                    <span className="self-start px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-bold">
                      {issue.theme}
                    </span>
                    <h3 className="font-extrabold text-sm sm:text-base text-slate-900 leading-snug">
                      {issue.title}
                    </h3>
                    <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed">
                      {issue.summary}
                    </p>
                  </div>
                  <span className="text-xs font-bold text-[#1e4b75] inline-flex items-center gap-1">
                    {isEn ? "Read issue" : "Sayıyı Oku"} <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </Link>
              ))}
            </div>

            <NewsletterSubscribeBox />
          </div>

          {/* Guides Teaser */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-xs">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#1e4b75] uppercase tracking-wider">
                <BookOpen className="w-4 h-4" />
                {isEn ? "Inventory Guides & Comparisons" : "Stok Yönetimi Rehberi & Karşılaştırmalar"}
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-1.5">
                {isEn
                  ? "How to Run Fast Phone-Based Stock Counts & Connect Google Sheets"
                  : "El Terminali Olmadan Stok Sayımı, GS1 Barkod Üretimi ve Google E-Tablolar Rehberi"}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-2">
                {isEn
                  ? "Read our step-by-step warehouse guides, ROI comparisons, and practical hardware store workflows."
                  : "Hırdavat ve depo işletmeleri için adım adım sayım rehberleri, maliyet kıyaslamaları ve pratik ipuçları."}
              </p>
            </div>
            <Link
              href="/rehber"
              className="h-12 px-5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-900 font-bold text-sm inline-flex items-center gap-2 shrink-0"
            >
              {isEn ? "Explore Guides" : "Rehberi İncele"}
              <ArrowRight className="w-4 h-4 text-[#1e4b75]" />
            </Link>
          </div>

          {/* Final Conversion Banner */}
          <div className="rounded-3xl bg-[#1e4b75] text-white p-7 sm:p-10 text-center flex flex-col items-center gap-4 shadow-xl">
            <h2 className="text-2xl sm:text-4xl font-extrabold max-w-2xl leading-tight">
              {isEn
                ? "Ready to Count Your Entire Warehouse 10x Faster?"
                : "Deponuzu 10 Kat Daha Hızlı Saymaya Hazır mısınız?"}
            </h2>
            <p className="text-sm sm:text-base text-white/80 max-w-xl">
              {isEn
                ? "Open StokNet right now on your phone or computer — test with demo company credentials in seconds."
                : "Hiçbir kurulum yapmadan şimdi telefonunuzda veya bilgisayarınızda açın; hazır demo firma girişiyle saniyeler içinde test edin."}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <Link
                href="/login"
                className="h-12 px-7 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-sm sm:text-base inline-flex items-center gap-2 shadow-md"
              >
                {isEn ? "Customer Login / Sign Up" : "Giriş Yap / Kayıt Ol"}
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/app?demo=1"
                className="h-12 px-5 rounded-2xl bg-white/12 hover:bg-white/20 border border-white/25 text-white font-bold text-sm inline-flex items-center gap-2"
              >
                <Zap className="w-4 h-4 text-amber-300" />
                {isEn ? "Try Live Demo" : "Canlı Demo"}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          ANDROID APK AUTO-UPDATING DOWNLOAD SECTION (GitHub Releases)
          ===================================================================== */}
      <AndroidDownloadSection isEn={isEn} />

      {/* =====================================================================
          FOOTER
          ===================================================================== */}
      <footer className="bg-white border-t border-slate-200 py-8">
        <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/icon-192.svg" alt="StokNet" className="w-6 h-6 rounded-md" />
            <span className="font-extrabold text-[#131e33] dark:text-white text-sm">
              stok<span className="text-[#16a34a] dark:text-emerald-400">net</span>
            </span>
            <span>·</span>
            <span>
              {isEn
                ? "Mobile Inventory, 2D/3D Map, Vision OCR & Google Sheets SaaS"
                : "Hızlı Stok Kontrolü, 2D/3D Harita, Vision OCR & Google E-Tablolar SaaS"}
            </span>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-4 font-semibold">
            <Link href="/login" className="hover:text-[#1e4b75]">
              {isEn ? "Sign In / Register" : "Giriş Yap / Kayıt Ol"}
            </Link>
            <Link href="/app?demo=1" className="hover:text-[#1e4b75]">
              {isEn ? "Live Demo" : "Canlı Demo"}
            </Link>
            <Link href="/blog" className="hover:text-[#1e4b75]">
              Blog
            </Link>
            <Link href="/bulten" className="hover:text-[#1e4b75]">
              {isEn ? "Newsletter" : "Haber Bülteni"}
            </Link>
            <Link href="/sss" className="hover:text-[#1e4b75]">
              {isEn ? "FAQ" : "SSS"}
            </Link>
            <Link href="/rehber" className="hover:text-[#1e4b75]">
              {isEn ? "Guides" : "Rehber"}
            </Link>
            <Link href="/gizlilik" className="hover:text-[#1e4b75]">
              {isEn ? "Privacy Policy" : "Gizlilik Politikası"}
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
