import type {
  AuditLogItem,
  CategoryItem,
  ProductRecord,
  StockMovement,
  StorageZone,
  SystemSettings,
  UserItem,
} from "@/types/inventory";

export type PlanTier = "Başlangıç" | "Profesyonel" | "Kurumsal";
export type TenantStatus = "Aktif" | "Deneme" | "Askıda";

export interface TenantLimits {
  maksUrun: number;
  maksKullanici: number;
  ocrHakkiAylik: number;
  sheetsSenkron: boolean;
  excelDisaAktar: boolean;
  etiketPdf: boolean;
  depoHaritasi: boolean;
}

export interface Tenant {
  id: string;
  slug: string;
  ad: string;
  sektor: string;
  yetkiliAdi: string;
  telefon: string;
  eposta: string;
  plan: PlanTier;
  durum: TenantStatus;
  abonelikBitis: string;
  olusturmaTarihi: string;
  limitler: TenantLimits;
  aylikOcrKullanim: number;
  records: ProductRecord[];
  categories: CategoryItem[];
  storageZones: StorageZone[];
  movements: StockMovement[];
  users: UserItem[];
  settings: SystemSettings;
  auditLogs: AuditLogItem[];
}

export interface GlobalAuditLog {
  id: string;
  tenantId: string;
  tenantAd: string;
  kullanici: string;
  islem: string;
  hedefId?: number;
  detay: string;
  saat: string;
  tarih: string;
}

export interface SaasDatabase {
  tenants: Tenant[];
  superAdminPin: string;
  globalAnnouncement: string;
  maintenanceMode: boolean;
  globalAuditLogs: GlobalAuditLog[];
}

export const PLAN_PRESETS: Record<PlanTier, TenantLimits> = {
  Başlangıç: {
    maksUrun: 250,
    maksKullanici: 2,
    ocrHakkiAylik: 100,
    sheetsSenkron: false,
    excelDisaAktar: true,
    etiketPdf: true,
    depoHaritasi: false,
  },
  Profesyonel: {
    maksUrun: 5000,
    maksKullanici: 10,
    ocrHakkiAylik: 1000,
    sheetsSenkron: true,
    excelDisaAktar: true,
    etiketPdf: true,
    depoHaritasi: true,
  },
  Kurumsal: {
    maksUrun: 999999,
    maksKullanici: 100,
    ocrHakkiAylik: 50000,
    sheetsSenkron: true,
    excelDisaAktar: true,
    etiketPdf: true,
    depoHaritasi: true,
  },
};

