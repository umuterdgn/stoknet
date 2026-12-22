export type NewsletterTheme =
  | "Saha İpucu"
  | "Maliyet & ROI"
  | "Otomasyon & AI"
  | "Excel & Sheets"
  | "Sektör Raporu";

export const NEWSLETTER_THEMES: NewsletterTheme[] = [
  "Saha İpucu",
  "Maliyet & ROI",
  "Otomasyon & AI",
  "Excel & Sheets",
  "Sektör Raporu",
];

export interface NewsletterIssue {
  issueNumber: number;
  slug: string;
  title: string;
  summary: string;
  theme: NewsletterTheme;
  publishedAt: string;
  readTime: string;
  highlights: string[];
  deepDive: string[];
  tipOfTheWeek: string;
}

function slugifyTr(text: string): string {
  return text
    .toLocaleLowerCase("tr-TR")
    .replace(/ğ/g, "g")
    .replace(/ü/g, "u")
    .replace(/ş/g, "s")
    .replace(/ı/g, "i")
    .replace(/ö/g, "o")
    .replace(/ç/g, "c")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function formatIsoDateWeeksAgo(indexFromLatest: number): string {
  const base = new Date("2026-12-21T08:00:00Z");
  base.setUTCDate(base.getUTCDate() - indexFromLatest * 3);
  return base.toISOString().slice(0, 10);
}

const NEWSLETTER_TOPICS: Array<{
  topic: string;
  theme: NewsletterTheme;
  angle: string;
  tip: string;
}> = [
  {
    topic: "El Terminali Olmadan Yıl Sonu Sayımını 1 Günde Bitirme Planı",
    theme: "Saha İpucu",
    angle: "3 kişilik ekiple telefon kamerası + QR giriş kullanarak 3.000 kalemlik deponun tek günde sayılması",
    tip: "Sayım öncesi her koridora numara verin ve her personeli tek bir kategoriye atayarak çift sayımı sıfırlayın.",
  },
  {
    topic: "Hibrit Tesseract + Vision AI OCR ile Etiket Okuma Maliyetini %80 Düşürmek",
    theme: "Otomasyon & AI",
    angle: "Düz etiketlerde ücretsiz yerel OCR, parlak/kıvrımlı kutularda yapay zeka kullanımıyla maksimum hız",
    tip: "Etiketi sarı çerçeve içine alıp kamerayı 15–20 cm mesafede sabit tuttuğunuzda okuma başarısı %95'in üzerine çıkar.",
  },
  {
    topic: "Google E-Tablolar Canlı Bağlantısı ile Ofis-Depo Kopukluğunu Bitirmek",
    theme: "Excel & Sheets",
    angle: "Depoda kaydedilen her ürünün anında satın alma ve muhasebe ekibinin ekranına düşmesi",
    tip: "Google E-Tablo'da 'Stok < 5' olan satırlara koşullu biçimlendirme (kırmızı dolgu) ekleyerek kritik stok alarmı kurun.",
  },
  {
    topic: "Barkodsuz Hırdavat Ürünlerinde GS1 (290) Etiketleme Maliyet Analizi",
    theme: "Maliyet & ROI",
    angle: "Açık satılan vida, kablo ve bağlantı elemanlarına 290 önekli barkod atayarak kasa hızını 4 kat artırma",
    tip: "Barkodsuz ürünlere tek seferde toplu Etiket PDF alıp şeffaf koli bandıyla raf önüne yapıştırın.",
  },
  {
    topic: "Hırdavat & Elektrik Mağazalarında En Çok Fire Verilen 5 Ürün Grubu",
    theme: "Sektör Raporu",
    angle: "Küçük el aletleri, şarjlı lambalar, silindir kilitler ve sarf malzemelerinde stok kaçaklarını önleme",
    tip: "Yüksek değerli küçük ürünlerde haftalık 10 dakikalık mini sayım yapmak yıllık fireyi %60 azaltır.",
  },
  {
    topic: "Excel (.xlsx) İçe Aktarma Öncesi Sütun Temizliği ve Hızlı Geçiş",
    theme: "Excel & Sheets",
    angle: "Eski muhasebe programından alınan Excel listesini 1 dakikada StokNet'e taşıma yöntemleri",
    tip: "Sütun başlıklarında 'Barkod, Marka, Ürün Adı, Stok, Alış, Satış' isimlerini kullanırsanız StokNet tüm alanları otomatik eşleştirir.",
  },
  {
    topic: "Personel Bazlı İşlem Logu ile Depo Sorumluluğunu Şeffaflaştırmak",
    theme: "Saha İpucu",
    angle: "Her çalışana ayrı PIN tanımlayarak hangi kaydın ne zaman eklendiğini veya güncellendiğini anlık izleme",
    tip: "Yönetici ve Personel rollerini ayırarak sistem ayarlarının yanlışlıkla değiştirilmesini engelleyin.",
  },
  {
    topic: "2026 Depo Donanım Maliyetleri: Telefon vs. Android El Terminali Kıyaslaması",
    theme: "Maliyet & ROI",
    angle: "3 el terminali için harcanacak ~75.000 ₺ bütçeyi stok ve nakit akışında tutmanın yolu",
    tip: "Karanlık raflarda telefon feneri butonunu açık tutmak harici lazer okuyucu performansına çok yaklaşır.",
  },
  {
    topic: "Fotoğraflı Stok Kartlarıyla Yanlış Ürün Sevkiyatını Önlemek",
    theme: "Otomasyon & AI",
    angle: "Benzer kodlu elektrik ve tesisat parçalarında görsel doğrulama sayesinde iade maliyetlerini düşürme",
    tip: "StokNet fotoğrafları otomatik sıkıştırdığı için yüzlerce ürün görseli ekleseniz bile uygulama hızı düşmez.",
  },
  {
    topic: "Alış-Satış Fiyatı Takibi ve Anlık Kâr Marjı Kontrolü",
    theme: "Maliyet & ROI",
    angle: "Tedarikçi zamları sonrası raf fiyatını güncellemeden satış yapmanın önüne geçme",
    tip: "5. Fiyatlar adımındaki otomatik kâr yüzdesi göstergesiyle düşük marjlı ürünleri anında fark edin.",
  },
  {
    topic: "Yapı Marketlerde Sezon Öncesi Stok Hazırlığı ve Kategori Ağacı Kurulumu",
    theme: "Sektör Raporu",
    angle: "Bahar ve yaz sezonu öncesi boya, bahçe ve tesisat gruplarını yeniden düzenleme",
    tip: "Kategori adlarını kısa ve net tutun; en fazla 8–10 ana kategori depoda arama hızını zirvede tutar.",
  },
  {
    topic: "Kayıtlı Barkod Tekrar Okutulduğunda Otomatik Ürün Tanıma Hızı",
    theme: "Otomasyon & AI",
    angle: "Daha önce kaydedilmiş bir barkodu okuttuğunuzda marka, ürün adı, kategori ve fiyatın otomatik gelmesi",
    tip: "Yeni gelen sevkiyatta aynı ürünü tekrar girmek yerine Kayıtlar sekmesinden bulup stok adedini güncelleyin.",
  },
  {
    topic: "Oto Yedek Parça Depolarında OEM Kodlarını OCR ile Hatasız Kaydetmek",
    theme: "Sektör Raporu",
    angle: "12–16 haneli alfanümerik parça kodlarını elle yazarken oluşan '0/O' ve '1/I' hatalarını bitirme",
    tip: "Parça etiketini düz ışık altında kadraja doldurarak çekmek OEM kod doğruluğunu belirgin biçimde artırır.",
  },
  {
    topic: "A4 ve Termal Etiket Yazıcılarda Barkod Okunurluğu İçin 4 Altın Kural",
    theme: "Saha İpucu",
    angle: "Sessiz bölge (quiet zone), kontrast ve doğru barkod boyutuyla tek seferde okunan etiketler",
    tip: "Etiket PDF yazdırırken tarayıcı yazdırma ayarlarında 'Ölçek: %100' seçili olduğundan emin olun.",
  },
  {
    topic: "Çok Şubeli İşletmelerde Süper Admin Paneli ile Merkezi Kontrol",
    theme: "Maliyet & ROI",
    angle: "Her şubeye ayrı Firma Kodu ve izole veritabanı açıp tüm envanter değerini tek ekrandan izleme",
    tip: "Haftalık JSON tam yedeği indirerek tüm şubelerin verisini kendi bilgisayarınızda da arşivleyin.",
  },
];

const EDITION_MODIFIERS = [
  { prefix: "Haftalık Saha Özeti", focus: "hızlı uygulama adımları ve pratik depo kuralları" },
  { prefix: "Sektör Analizi", focus: "hırdavat, elektrik ve yapı market sahasından güncel veriler" },
  { prefix: "Maliyet & Verimlilik Raporu", focus: "zaman tasarrufu ve kâr marjı hesaplamaları" },
  { prefix: "Otomasyon Bülteni", focus: "barkod, AI OCR ve Google E-Tablolar entegrasyon tüyoları" },
  { prefix: "Yönetici Özeti", focus: "çoklu personel, denetim izi ve stok doğruluk metrikleri" },
  { prefix: "Depo Optimizasyon Notları", focus: "raf düzeni, fire azaltma ve kritik stok takibi" },
  { prefix: "Pratik Uygulama Rehberi", focus: "2 dakikada devreye alınabilen hazır iş akışları" },
];

function generateAllNewsletterIssues(): NewsletterIssue[] {
  const issues: NewsletterIssue[] = [];
  const total = NEWSLETTER_TOPICS.length * EDITION_MODIFIERS.length; // 15 * 7 = 105 issues!

  let idx = 0;
  for (let m = 0; m < EDITION_MODIFIERS.length; m++) {
    const mod = EDITION_MODIFIERS[m];
    for (let t = 0; t < NEWSLETTER_TOPICS.length; t++) {
      const item = NEWSLETTER_TOPICS[t];
      const issueNumber = total - idx;
      const fullTitle = `Sayı #${issueNumber} · ${mod.prefix}: ${item.topic}`;
      const slug = `sayi-${issueNumber}-${slugifyTr(item.topic).slice(0, 64)}`;

      issues.push({
        issueNumber,
        slug,
        title: fullTitle,
        summary: `${item.angle}. Bu sayıda ${mod.focus} ele alınıyor.`,
        theme: item.theme,
        publishedAt: formatIsoDateWeeksAgo(idx),
        readTime: `${3 + (issueNumber % 3)} dk okuma`,
        highlights: [
          `Ana Gündem: ${item.topic}`,
          `Saha Odağı: ${item.angle}`,
          `Bülten Odağı: ${mod.focus.charAt(0).toUpperCase() + mod.focus.slice(1)}`,
        ],
        deepDive: [
          `StokNet Haber Bülteni'nin ${issueNumber}. sayısında odak noktamız "${item.topic}". Depo ve mağaza operasyonlarında en büyük kayıp genellikle gözden kaçan küçük tekrarlı işlemlerden doğar. ${item.angle} yaklaşımıyla ekibinizin her gün harcadığı manuel veri giriş süresini dramatik biçimde azaltabilirsiniz.`,
          `Bu sayının ${mod.prefix.toLocaleLowerCase("tr-TR")} perspektifinde öne çıkan temel kural, ölçülebilir ve tek ekrandan yönetilebilir bir akış kurmaktır. Cep telefonu kamerası, GS1 (290) barkod üretimi, hibrit OCR ve canlı Google E-Tablolar bağlantısı birleştiğinde el terminali yatırımı olmadan kurumsal hız yakalanır.`,
          `Hemen bu hafta uygulamak için tek bir raf veya kategori seçin, 50 ürünü StokNet ile sayıp süreyi kronometreyle ölçün. Eski yöntemle aradaki farkı ilk 15 dakikada göreceksiniz.`,
        ],
        tipOfTheWeek: item.tip,
      });
      idx += 1;
    }
  }

  return issues;
}

export const NEWSLETTER_ISSUES: NewsletterIssue[] = generateAllNewsletterIssues();

export function getNewsletterBySlug(slug: string): NewsletterIssue | undefined {
  return NEWSLETTER_ISSUES.find((i) => i.slug === slug);
}
