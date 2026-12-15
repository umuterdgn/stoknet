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

export interface ProductRecord {
  id: number;
  barkod: string;
  barkodTipi: "okunan" | "sistem";
  marka: string;
  urunAdi: string;
  olcu: string;
  stok: number;
  kategori: string;
  urunGrubu: string;
  alisFiyati: number | null;
  satisFiyati: number | null;
  fotograf?: string;
  kullanici: string;
  olusturmaTarihi: string;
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
  kategori: string;
  urunGrubu: string;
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

export const EMPTY_DRAFT: WizardDraft = {
  editingId: null,
  barkod: "",
  barkodTipi: "okunan",
  marka: "",
  urunAdi: "",
  olcu: "",
  stok: 1,
  kategori: "",
  urunGrubu: "",
  alisFiyati: "",
  satisFiyati: "",
  fotograf: "",
};

