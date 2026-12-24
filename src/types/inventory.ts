export type UserRole = "Yönetici" | "Personel";

export interface UserItem {
  id: string;
  ad: string;
  pin: string;
  rol: UserRole;
  aktif: boolean;
}

export interface CategoryItem {
  id: string;
  ad: string;
  gruplar: string[];
}

export type StorageZoneType =
  | "reyon"
  | "raf"
  | "palet"
  | "depo"
  | "vitrin"
  | "cekmece"
  | "soguk_hava"
  | "ozel";

export interface StorageZone {
  id: string;
  kod: string;
  ad: string;
  tip: StorageZoneType;
  x: number; // grid column 0..11
  y: number; // grid row 0..7
  w: number; // grid width 1..6
  h: number; // grid height 1..4
  rafSayisi: number; // vertical shelf levels 1..6
  bolmeSayisi: number; // horizontal slots per shelf 1..8
  renk: string;
}

export interface ProductLocation {
  zoneId: string;
  zoneKod: string;
  zoneAd: string;
  rafNo: number;
  bolmeNo?: number;
}

export interface StockMovement {
  id: string;
  productId: number;
  barkod: string;
  urunBaslik: string;
  tip: "giris" | "cikis" | "sayim" | "transfer";
  miktar: number;
  oncekiStok: number;
  yeniStok: number;
  konumMetni?: string;
  aciklama?: string;
  kullanici: string;
  tarih: string;
}

export interface ProductRecord {
  id: number;
  barkod: string;
  barkodTipi: "okunan" | "sistem";
  marka: string;
  urunAdi: string;
  olcu: string;
  stok: number;
  minStok?: number;
  kategori: string;
  urunGrubu: string;
  konum?: ProductLocation;
  alisFiyati: number | null;
  satisFiyati: number | null;
  fotograf?: string;
  kullanici: string;
  olusturmaTarihi: string;
  sonStokGirisTarihi?: string;
  guncellemeTarihi?: string;
}

export interface AuditLogItem {
  id: string;
  kullanici: string;
  islem: "kaydet" | "guncelle" | "barkod_uret" | "sil" | "senkronla" | "ayar";
  hedefId?: number;
  detay: string;
  saat: string;
  tarih: string;
}

export interface SystemSettings {
  barkodOneki: string;
  googleSheetId: string;
  googleSheetSayfa: string;
  sonExcelGuncelleme?: string;
  sonSheetsSenkron?: string;
}

export interface WizardDraft {
  editingId: number | null;
  barkod: string;
  barkodTipi: "okunan" | "sistem";
  marka: string;
  urunAdi: string;
  olcu: string;
  stok: number;
  minStok: string;
  kategori: string;
  urunGrubu: string;
  konumZoneId: string;
  konumRafNo: number;
  konumBolmeNo: number;
  alisFiyati: string;
  satisFiyati: string;
  fotograf: string;
}

export const DEFAULT_USERS: UserItem[] = [
  { id: "u-admin", ad: "admin", pin: "1234", rol: "Yönetici", aktif: true },
  { id: "u-personel1", ad: "personel1", pin: "0000", rol: "Personel", aktif: true },
];

export const DEFAULT_CATEGORIES: CategoryItem[] = [
  {
    id: "cat-elektrik",
    ad: "Elektrik Ve Elektronik",
    gruplar: ["Şarjlı lamba", "Şarj", "Kablo & Priz", "Aydınlatma"],
  },
  {
    id: "cat-hirdavat",
    ad: "Hırdavat",
    gruplar: ["Matkap Uçları", "El Aletleri", "Bağlantı Elemanları", "Boya & Yapıştırıcı"],
  },
];

export const DEFAULT_SETTINGS: SystemSettings = {
  barkodOneki: "290",
  googleSheetId: "",
  googleSheetSayfa: "Ürünler",
};

export const DEFAULT_STORAGE_ZONES: StorageZone[] = [
  {
    id: "zone-a1",
    kod: "A-01",
    ad: "Elektrik & Aydınlatma Reyonu",
    tip: "reyon",
    x: 0,
    y: 0,
    w: 4,
    h: 2,
    rafSayisi: 4,
    bolmeSayisi: 4,
    renk: "#1e4b75",
  },
  {
    id: "zone-b1",
    kod: "B-01",
    ad: "Hırdavat & El Aletleri Rafı",
    tip: "raf",
    x: 4,
    y: 0,
    w: 4,
    h: 2,
    rafSayisi: 5,
    bolmeSayisi: 4,
    renk: "#0f766e",
  },
  {
    id: "zone-c1",
    kod: "C-01",
    ad: "Bağlantı & Kilit Çekmeceleri",
    tip: "cekmece",
    x: 8,
    y: 0,
    w: 4,
    h: 2,
    rafSayisi: 3,
    bolmeSayisi: 6,
    renk: "#b45309",
  },
  {
    id: "zone-p1",
    kod: "P-01",
    ad: "Boya & Kimyasal Palet Alanı",
    tip: "palet",
    x: 0,
    y: 3,
    w: 6,
    h: 3,
    rafSayisi: 2,
    bolmeSayisi: 4,
    renk: "#6d28d9",
  },
  {
    id: "zone-d1",
    kod: "D-01",
    ad: "Arka Yedek Depo",
    tip: "depo",
    x: 6,
    y: 3,
    w: 6,
    h: 3,
    rafSayisi: 4,
    bolmeSayisi: 4,
    renk: "#334155",
  },
];

export const EMPTY_DRAFT: WizardDraft = {
  editingId: null,
  barkod: "",
  barkodTipi: "okunan",
  marka: "",
  urunAdi: "",
  olcu: "",
  stok: 1,
  minStok: "",
  kategori: "",
  urunGrubu: "",
  konumZoneId: "",
  konumRafNo: 1,
  konumBolmeNo: 1,
  alisFiyati: "",
  satisFiyati: "",
  fotograf: "",
};

export function formatLocationLabel(konum?: ProductLocation | null): string {
  if (!konum) return "";
  const parts = [konum.zoneKod, `Raf ${konum.rafNo}`];
  if (konum.bolmeNo) parts.push(`Göz ${konum.bolmeNo}`);
  return parts.join(" · ");
}

