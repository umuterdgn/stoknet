export interface BlogFaq {
  q: string;
  a: string;
}

export interface BlogSection {
  heading: string;
  body: string;
  bullets?: string[];
}

export interface BlogPost {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  category: BlogCategory;
  publishedAt: string;
  readTime: string;
  keywords: string[];
  keyTakeaways: string[];
  sections: BlogSection[];
  faqs: BlogFaq[];
}

export type BlogCategory =
  | "Stok Sayımı"
  | "Barkod & GS1"
  | "Yapay Zeka & OCR"
  | "Excel & Google Sheets"
  | "Sektör Rehberi"
  | "Depo Yönetimi";

export const BLOG_CATEGORIES: BlogCategory[] = [
  "Stok Sayımı",
  "Barkod & GS1",
  "Yapay Zeka & OCR",
  "Excel & Google Sheets",
  "Sektör Rehberi",
  "Depo Yönetimi",
];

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

function formatIsoDateDaysAgo(daysAgo: number): string {
  const base = new Date("2026-12-20T09:00:00Z");
  base.setUTCDate(base.getUTCDate() - daysAgo);
  return base.toISOString().slice(0, 10);
}

interface TopicSeed {
  title: string;
  category: BlogCategory;
  focus: string;
  metric: string;
  keywords: string[];
}

const CORE_TOPICS: TopicSeed[] = [
  {
    title: "El Terminali Olmadan Cep Telefonuyla 3 Saniyede Stok Sayımı Nasıl Yapılır?",
    category: "Stok Sayımı",
    focus: "mevcut cep telefonlarıyla sıfır donanım maliyetli mobil sayım akışı",
    metric: "1.000 üründe ~1,5 saat sayım süresi ve 0 ₺ donanım yatırımı",
    keywords: ["telefonla stok sayımı", "el terminali olmadan stok", "mobil stok sayım uygulaması"],
  },
  {
    title: "Barkodsuz Ürünlere GS1 (290) Mağaza İçi EAN-13 Barkod Üretme Rehberi",
    category: "Barkod & GS1",
    focus: "üretici barkodu olmayan açık ürünlere uluslararası standartta EAN-13 atama",
    metric: "tek dokunuşla kontrol basamağı geçerli 13 haneli barkod üretimi",
    keywords: ["gs1 290 barkod", "ean-13 barkod üretme", "barkodsuz ürün stok takibi"],
  },
  {
    title: "Yapay Zeka (Vision AI) + Tesseract OCR ile Ürün Kutusundan Otomatik Marka ve Model Okuma",
    category: "Yapay Zeka & OCR",
    focus: "hibrit OCR motoru ile klavyeden yazmadan marka, ürün adı ve ölçü ayıklama",
    metric: "ürün başı %85 daha az manuel yazım ve ~1 saniyede form doldurma",
    keywords: ["yapay zeka etiket okuma", "tesseract ocr stok", "ürün etiketi ocr"],
  },
  {
    title: "Google E-Tablolar ile Canlı Depo Stok Takibi: 3 Adımda Otomatik Senkronizasyon",
    category: "Excel & Google Sheets",
    focus: "depodan girilen her ürünün anında ofisteki Google E-Tablosuna aktarılması",
    metric: "kopyala-yapıştır hatasını %0'a indiren canlı servis hesabı bağlantısı",
    keywords: ["google e-tablolar stok programı", "google sheets canlı stok", "bulut stok tablosu"],
  },
  {
    title: "Excel (.xlsx) Stok Listenizi Saniyeler İçinde Mobil Sayım Uygulamasına Aktarma",
    category: "Excel & Google Sheets",
    focus: "mevcut muhasebe veya depo Excel dosyalarını bozmadan içeri/dışarı aktarma",
    metric: "binlerce satırlık envanteri 10 saniyede firma veritabanına yükleme",
    keywords: ["excel stok aktarma", "xlsx envanter yükleme", "excel stok takip programı"],
  },
  {
    title: "Taranabilir Raf ve Ürün Barkod Etiketi PDF Yazdırma Standartları",
    category: "Barkod & GS1",
    focus: "termal ve A4 yazıcılarda her barkod okuyucunun anında okuyacağı etiket tasarımı",
    metric: "tek ürün veya tüm kategori için tek tıkla yazdırılabilir PDF etiketi",
    keywords: ["barkod etiket pdf", "raf etiketi yazdırma", "ean13 code128 etiket"],
  },
  {
    title: "QR Kod ile Çoklu Personel Sayımı: Uygulama Kurmadan Ekibi 2 Dakikada Sahaya İndirin",
    category: "Depo Yönetimi",
    focus: "personelin kendi telefonuyla QR okutup PIN ile giriş yaparak eş zamanlı sayım yapması",
    metric: "kullanıcı bazlı işlem logu ve rol yetkilendirmesi (Yönetici/Personel)",
    keywords: ["qr kod stok sayımı", "çoklu personel envanter", "depo ekip yönetimi"],
  },
  {
    title: "Yıl Sonu Envanter Sayımında Fire ve Sayım Farklarını %70 Azaltmanın 7 Yolu",
    category: "Stok Sayımı",
    focus: "çift sayımı, eksik raf geçişini ve yazım hatalarını önleyen disiplinli sayım protokolü",
    metric: "sayım doğruluk oranını %99,2 üzerine taşıyan barkod + fotoğraf kontrolü",
    keywords: ["yıl sonu stok sayımı", "envanter fire azaltma", "stok sayım farkı"],
  },
  {
    title: "ABC Stok Analizi Nedir? Küçük ve Orta Ölçekli Depolarda Nasıl Uygulanır?",
    category: "Depo Yönetimi",
    focus: "ciroda en büyük paya sahip A grubu ürünlere öncelikli sayım ve kritik stok takibi",
    metric: "nakit akışını hızlandıran ve ölü stoğu ortaya çıkaran sınıflandırma",
    keywords: ["abc stok analizi", "ölü stok tespiti", "kritik stok yönetimi"],
  },
  {
    title: "Alış ve Satış Fiyatı Takibiyle Anlık Kâr Marjı Hesaplama Yöntemleri",
    category: "Depo Yönetimi",
    focus: "ürün girişi sırasında alış/satış farkından tahmini kâr yüzdesini anlık görme",
    metric: "hatalı fiyatlandırma kaynaklı marj kaybını anında engelleme",
    keywords: ["stok kâr marjı hesaplama", "alış satış fiyatı takibi", "perakende kâr analizi"],
  },
  {
    title: "Karanlık Depo Raflarında Telefon Kamerasıyla Hızlı Barkod Okuma Teknikleri",
    category: "Barkod & GS1",
    focus: "fener destekli canlı kamera kadrajı ve doğru okuma mesafesi ipuçları",
    metric: "düşük ışıkta bile saniyenin altında EAN-13 ve Code-128 yakalama",
    keywords: ["kamera ile barkod okuma", "telefon barkod okuyucu", "depo barkod tarama"],
  },
  {
    title: "Çok Şubeli İşletmeler İçin İzole Veritabanı (Multi-Tenant SaaS) Mimarisi Neden Önemlidir?",
    category: "Depo Yönetimi",
    focus: "her şube veya firmanın verisinin diğerlerinden tamamen ayrı ve güvenli tutulması",
    metric: "şube bazlı kullanıcı, kategori, barkod öneki ve Google E-Tablo izolasyonu",
    keywords: ["çok şubeli stok programı", "saas stok yönetimi", "izole depo veritabanı"],
  },
  {
    title: "El Terminali + ERP vs. Mobil SaaS Stok Uygulaması: 2026 Gerçek Maliyet Karşılaştırması",
    category: "Stok Sayımı",
    focus: "3 personelli bir işletmede donanım, lisans ve eğitim maliyetlerinin net kıyaslaması",
    metric: "ilk yılda 75.000 ₺'ye varan donanım tasarrufu",
    keywords: ["el terminali fiyatları 2026", "stok programı karşılaştırma", "ucuz stok takip"],
  },
  {
    title: "Ürün Fotoğraflı Stok Kartı Tutmanın Depo Hatalarına ve İade Oranlarına Etkisi",
    category: "Yapay Zeka & OCR",
    focus: "benzer kodlu parçaların karıştırılmasını önleyen sıkıştırılmış ürün fotoğrafı ekleme",
    metric: "yanlış ürün sevkiyatında %60'a varan düşüş",
    keywords: ["fotoğraflı stok takibi", "ürün görselli envanter", "depo hata önleme"],
  },
  {
    title: "Kategori ve Ürün Grubu Ağacı Nasıl Kurulur? Hızlı Arama İçin Doğru Taksonomi",
    category: "Depo Yönetimi",
    focus: "karmaşık depoları 2 katmanlı kategori ve ürün grubu yapısıyla saniyede filtrelenebilir hale getirme",
    metric: "ürün bulma süresini 2 dakikadan 5 saniyeye indiren yapı",
    keywords: ["ürün kategori ağacı", "depo raf sınıflandırma", "stok gruplama"],
  },
];

interface SectorSeed {
  sector: string;
  items: string;
  challenge: string;
  keyword: string;
}

const SECTORS: SectorSeed[] = [
  {
    sector: "Hırdavat ve Nalburiye Mağazaları",
    items: "matkap uçları, vida, dübel, kilit silindirleri ve el aletleri",
    challenge: "binlerce küçük ve barkodsuz ürün çeşidinin hızlı sayılması",
    keyword: "hırdavat stok programı",
  },
  {
    sector: "Elektrik ve Aydınlatma Toptancıları",
    items: "LED projektörler, kablolar, sigortalar, anahtar-priz serileri",
    challenge: "watt, kelvin ve seri kodlarının karıştırılmadan kaydedilmesi",
    keyword: "elektrik malzemeleri stok takibi",
  },
  {
    sector: "Yapı Market ve İnşaat Malzemesi Depoları",
    items: "boya kovaları, silikon-mastikler, el arabaları, kesici diskler",
    challenge: "büyük hacimli ve farklı birimlerdeki ürünlerin sahada sayılması",
    keyword: "yapı market stok sayımı",
  },
  {
    sector: "Oto Yedek Parça ve Servis Depoları",
    items: "filtreler, balatalar, sensörler, kayışlar ve OEM parça kutuları",
    challenge: "uzun OEM parça numaralarının hatasız okunması",
    keyword: "oto yedek parça stok programı",
  },
  {
    sector: "Su ve Sıhhi Tesisat Tedarikçileri",
    items: "PPRC borular, dirsekler, vanalar, armatürler ve flex hortumlar",
    challenge: "çap ve inç ölçülerinin (1/2, 3/4, 32mm) eksiksiz girilmesi",
    keyword: "tesisat malzemeleri stok takibi",
  },
  {
    sector: "E-Ticaret ve Pazaryeri Depoları",
    items: "Trendyol, Hepsiburada ve N11 siparişlerine hazır SKU paketleri",
    challenge: "anlık stok güncellemelerini Google E-Tablolar ve Excel'e hızla aktarma",
    keyword: "e-ticaret depo stok sayımı",
  },
  {
    sector: "Boya, Kimyasal ve Yapıştırıcı Bayileri",
    items: "iç/dış cephe boyaları, tinerler, epoksi ve sprey boyalar",
    challenge: "renk kodu, litre ve ağırlık bilgilerinin etiketten hızlı okunması",
    keyword: "boya bayisi stok programı",
  },
  {
    sector: "Tarım, Bahçe ve Sulama Ekipmanları",
    items: "damlama boruları, budama makasları, motorlu testere yedekleri",
    challenge: "sezon öncesi yoğun stok girişlerini kısa sürede tamamlama",
    keyword: "tarım malzemeleri stok takibi",
  },
  {
    sector: "Mobilya Aksesuarı ve Marangoz Tedarikçileri",
    items: "menteşeler, ray sistemleri, kulplar, kenar bantları ve tutkallar",
    challenge: "kutu içi adet ve ölçü farklarının doğru kaydedilmesi",
    keyword: "mobilya aksesuar stok programı",
  },
  {
    sector: "Isıtma, Soğutma ve Kombi Yedek Parça Depoları",
    items: "sirkülasyon pompaları, genleşme tankları, termostat ve sensörler",
    challenge: "teknik model kodlarının kutu üzerinden OCR ile hızlı girilmesi",
    keyword: "kombi yedek parça stok takibi",
  },
  {
    sector: "Kırtasiye, Ofis ve Ambalaj Toptancıları",
    items: "koli bantları, kartuşlar, kağıt topları ve okul sezon ürünleri",
    challenge: "sezon başında binlerce barkodlu/barkodsuz ürünü tek günde sayma",
    keyword: "kırtasiye stok sayım programı",
  },
  {
    sector: "Medikal Malzeme ve Laboratuvar Depoları",
    items: "sarf malzemeler, koruyucu ekipmanlar ve cihaz aksesuarları",
    challenge: "düzenli sayım geçmişi ve personel işlem logu tutma",
    keyword: "medikal stok takip uygulaması",
  },
  {
    sector: "Tekstil, Tuhafiye ve Aksesuar Atölyeleri",
    items: "fermuarlar, düğmeler, iplik bobinleri ve kumaş topları",
    challenge: "barkodsuz ürünlere özel GS1 290 barkod ve raf etiketi basma",
    keyword: "tekstil aksesuar stok takibi",
  },
  {
    sector: "Toptan Gıda ve İçecek Dağıtım Depoları",
    items: "koli bazlı kuru gıda, temizlik ve sarf ürünleri",
    challenge: "hızlı +10/+50/+100 adet girişiyle yüksek hacimli sayım",
    keyword: "toptan gıda stok sayımı",
  },
  {
    sector: "Endüstriyel Rulman, Kayış ve Pnömatik Bayileri",
    items: "rulman kodları, keçe, hortum rakorları ve basınç valfleri",
    challenge: "milimetrik ölçü ve marka/seri kodlarının hatasız ayrıştırılması",
    keyword: "rulman pnömatik stok programı",
  },
];

interface AngleSeed {
  suffixTitle: (sector: string) => string;
  category: BlogCategory;
  focusFn: (s: SectorSeed) => string;
  metric: string;
}

const SECTOR_ANGLES: AngleSeed[] = [
  {
    suffixTitle: (sector) => `${sector} İçin Telefonla Hızlı Stok Sayımı Rehberi`,
    category: "Sektör Rehberi",
    focusFn: (s) => `${s.sector} tarafında ${s.items} gibi ürünlerde ${s.challenge}`,
    metric: "ürün başı 3–5 saniye sayım hızı ve el terminali gerektirmeyen mobil akış",
  },
  {
    suffixTitle: (sector) => `${sector} Barkodsuz Ürünlerde GS1 (290) Barkod ve Etiket PDF Çözümü`,
    category: "Barkod & GS1",
    focusFn: (s) => `${s.sector} raflarındaki barkodsuz ${s.items} için standart EAN-13 üretimi ve PDF etiketleme`,
    metric: "tüm el ve masaüstü okuyucularla %100 uyumlu GS1 290 barkodlar",
  },
  {
    suffixTitle: (sector) => `${sector} İçin Yapay Zeka OCR ile Kutu Etiketinden Otomatik Ürün Girişi`,
    category: "Yapay Zeka & OCR",
    focusFn: (s) => `${s.sector} ürün kutularındaki marka, model ve ölçü bilgilerinin fotoğrafla otomatik doldurulması`,
    metric: "yazım hatalarını %90 azaltan hibrit Tesseract + Vision AI okuma",
  },
  {
    suffixTitle: (sector) => `${sector} Google E-Tablolar ve Excel Canlı Stok Senkronizasyonu`,
    category: "Excel & Google Sheets",
    focusFn: (s) => `${s.sector} için depo sayım verilerinin tek tıkla Excel (.xlsx) ve Google E-Tablolar'a aktarılması`,
    metric: "ofis ve depo arasında sıfır gecikmeli canlı tablo paylaşımı",
  },
  {
    suffixTitle: (sector) => `${sector} Çoklu Personel Sayımı ve Fire Önleme Stratejileri`,
    category: "Stok Sayımı",
    focusFn: (s) => `${s.sector} depolarında birden fazla personelin PIN ile giriş yapıp işlem logu bırakarak sayım yapması`,
    metric: "kimin hangi ürünü saat kaçta girdiğini gösteren tam denetim izi",
  },
  {
    suffixTitle: (sector) => `${sector} Maliyet, Alış-Satış Fiyatı ve Kritik Stok Kontrol Listesi`,
    category: "Depo Yönetimi",
    focusFn: (s) => `${s.sector} işletmelerinde ${s.items} kalemleri için kârlılık ve stok devir hızı optimizasyonu`,
    metric: "anlık tahmini kâr yüzdesi ve kategori bazlı envanter değerleme",
  },
];

function buildArticle(
  id: number,
  title: string,
  category: BlogCategory,
  focus: string,
  metric: string,
  keywords: string[],
  daysAgo: number
): BlogPost {
  const slug = slugifyTr(title);
  const excerpt = `${title}: ${focus} için adım adım uygulama rehberi, pratik kontrol listesi ve sahada kanıtlanmış hız ipuçları (${metric}).`;

  return {
    id,
    slug,
    title,
    excerpt,
    category,
    publishedAt: formatIsoDateDaysAgo(daysAgo),
    readTime: `${4 + (id % 4)} dk okuma`,
    keywords,
    keyTakeaways: [
      `Odak nokta: ${focus.charAt(0).toUpperCase() + focus.slice(1)}.`,
      `Beklenen kazanım: ${metric}.`,
      "StokNet ile ek el terminali almadan mevcut cep telefonları üzerinden dakikalar içinde devreye alınabilir.",
      "Tüm kayıtlar tek tıkla Excel (.xlsx) veya canlı Google E-Tablolar'a aktarılabilir.",
    ],
    sections: [
      {
        heading: "Neden Geleneksel Yöntemler Bu Süreçte Yavaş Kalıyor?",
        body: `Kağıt liste ve akşam ofiste manuel Excel girişi modeli, özellikle ${focus} söz konusu olduğunda ciddi zaman kaybına ve yazım hatalarına yol açar. Barkodsuz ürünler, benzer model kodları ve farklı ölçü birimleri eklendiğinde sayım süresi katlanarak artar.`,
        bullets: [
          "Kağıttan bilgisayara aktarımda %10–15 arası yazım ve satır kayması hatası oluşur.",
          "El terminali yatırımı personel başına 15.000–40.000 ₺ ek donanım maliyeti çıkarır.",
          "Birden fazla personel aynı anda sayım yaptığında Excel dosyalarını birleştirmek çakışma üretir.",
        ],
      },
      {
        heading: "StokNet ile 6 Adımlı Hızlı Uygulama Akışı",
        body: `StokNet, ${focus} sürecini herkesin 2 dakikada öğrenebileceği mobil öncelikli 6 adıma indirger. Telefon kamerasıyla barkod okuma veya GS1 (290) barkod üretimi, hibrit Tesseract + Vision AI etiket okuma, tek elle adet girişi ve anında Google E-Tablolar aktarımı tek ekranda birleşir.`,
        bullets: [
          "1. Adım (Barkod): Kamerayla okutun veya barkod yoksa tek tıkla 290 önekli EAN-13 üretin.",
          "2. Adım (OCR): Ürün kutusunun fotoğrafını çekin; marka, ürün adı ve ölçü otomatik dolsun.",
          "3. Adım (Stok & Fiyat): +5/+10/+20/+50 kısayollarıyla adedi girin, opsiyonel alış/satış fiyatıyla kârı görün.",
          "4. Adım (Aktarım): Kayıtlar sekmesinden .xlsx Excel indirin, Etiket PDF yazdırın veya Google E-Tablo'ya senkronlayın.",
        ],
      },
      {
        heading: "Sahada En Yüksek Verim İçin Kontrol Listesi",
        body: `İlk sayıma başlamadan önce kısa bir hazırlık yapmak ${metric} hedefine ilk günden ulaşmanızı sağlar. Özellikle kategori/ürün grubu ağacını netleştirmek ve personele ayrı PIN tanımlamak rapor kalitesini doğrudan yükseltir.`,
        bullets: [
          "Her raf veya koridor için tek bir kategori ve 3–5 net ürün grubu belirleyin.",
          "Barkodsuz açık ürünler için sayım sırasında GS1 barkod üretip akşam toplu Etiket PDF basın.",
          "Ofisteki Google E-Tablonuzu Sistem sekmesinden bağlayarak yöneticilerin sayımı canlı izlemesini sağlayın.",
        ],
      },
    ],
    faqs: [
      {
        q: `${title} sürecinde el terminali almam gerekir mi?`,
        a: "Hayır. StokNet doğrudan iOS ve Android telefon tarayıcılarında çalışır; telefon kamerası hem barkod okuyucu hem de yapay zeka etiket okuyucu (OCR) olarak görev yapar.",
      },
      {
        q: "Sayılan verileri mevcut Excel veya Google E-Tablolar düzenime aktarabilir miyim?",
        a: "Evet. Tüm stok kayıtlarını tek tıkla .xlsx Excel dosyası olarak indirebilir, mevcut Excel listenizi içeri yükleyebilir veya Google E-Tablolar'a canlı senkronizasyon kurabilirsiniz.",
      },
    ],
  };
}

function generateAllBlogPosts(): BlogPost[] {
  const posts: BlogPost[] = [];
  let id = 1;

  // 15 flagship core guides
  for (const seed of CORE_TOPICS) {
    posts.push(
      buildArticle(id, seed.title, seed.category, seed.focus, seed.metric, seed.keywords, id * 2)
    );
    id += 1;
  }

  // 15 sectors x 6 angles = 90 sector-specific deep guides -> Total: 105 unique blog posts
  for (const angle of SECTOR_ANGLES) {
    for (const sector of SECTORS) {
      const title = angle.suffixTitle(sector.sector);
      const focus = angle.focusFn(sector);
      posts.push(
        buildArticle(
          id,
          title,
          angle.category,
          focus,
          angle.metric,
          [sector.keyword, angle.category.toLocaleLowerCase("tr-TR"), "stoknet", "stok takip"],
          id * 2 + 1
        )
      );
      id += 1;
    }
  }

  return posts;
}

export const BLOG_POSTS: BlogPost[] = generateAllBlogPosts();

export function getBlogPostBySlug(slug: string): BlogPost | undefined {
  return BLOG_POSTS.find((p) => p.slug === slug);
}
