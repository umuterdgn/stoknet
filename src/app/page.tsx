import React from "react";
import { LandingInteractive } from "@/components/LandingInteractive";
import { FAQ_ITEMS } from "@/lib/landing-data";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://stoknet.vercel.app";

export default function HomePage() {
  const softwareSchema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "StokNet",
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web, iOS, Android",
    url: SITE_URL,
    inLanguage: ["tr", "en"],
    description:
      "El terminali olmadan cep telefonuyla 3 saniyede stok girişi, yapay zeka etiket okuma (OCR), GS1 barkod üretimi, Excel (.xlsx) ve Google E-Tablolar canlı senkronizasyonu sunan çok kiracılı SaaS stok yönetim sistemi.",
    offers: [
      {
        "@type": "Offer",
        name: "Başlangıç",
        price: "0",
        priceCurrency: "TRY",
      },
    ],
    featureList: [
      "Telefon kamerası ile barkod okuma",
      "Barkodsuz ürünlere GS1 (290) EAN-13 barkod üretimi",
      "Yapay zeka (Vision AI) ile fotoğraftan marka, ürün adı ve ölçü okuma",
      "Tek tıkla Excel (.xlsx) içe ve dışa aktarma",
      "Canlı Google E-Tablolar senkronizasyonu",
      "Taranabilir barkod etiket PDF yazdırma",
      "QR kod ile çoklu personel girişi ve Süper Admin SaaS kontrol paneli",
    ],
  };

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

  const howToSchema = {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: "StokNet ile El Terminali Olmadan 3 Adımda Stok Sayımı Nasıl Yapılır?",
    description:
      "Cep telefonunuzun kamerasıyla barkod okuyarak, etiket fotoğrafından marka ve ürün adını doldurarak ve Google E-Tablolar'a aktararak hızlı stok sayımı yapma rehberi.",
    step: [
      {
        "@type": "HowToStep",
        position: 1,
        name: "Barkodu okutun veya GS1 barkod üretin",
        text: "1. Barkod ekranında ürün barkodunu telefon kamerasına gösterin; barkod yoksa tek tıkla 290 önekli EAN-13 barkodu üretin.",
      },
      {
        "@type": "HowToStep",
        position: 2,
        name: "Etiketi çekin, yapay zeka marka ve ürün adını doldursun",
        text: "2. Marka & Ürün Adı adımında ürün kutusunu sarı çerçeveye alıp fotoğraf çekin; Vision AI marka, model ve ölçü bilgilerini otomatik doldurur.",
      },
      {
        "@type": "HowToStep",
        position: 3,
        name: "Stok adedini girip Excel ve Google E-Tablolar'a kaydedin",
        text: "Stok adedini tek dokunuşla girip Kaydet'e basın. Kayıt firmanızın izole veritabanına ve bağlı Google E-Tablonuza anında işlenir.",
      },
    ],
  };

  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "StokNet",
    url: SITE_URL,
    logo: `${SITE_URL}/icon-512.svg`,
    description:
      "El terminali olmadan cep telefonuyla 3 saniyede stok sayımı, GS1 barkod üretimi, yapay zeka OCR ve Google E-Tablolar senkronizasyonu sunan çok kiracılı SaaS platformu.",
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(howToSchema) }}
      />
      <LandingInteractive />
    </>
  );
}
