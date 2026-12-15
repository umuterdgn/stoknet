import {
  DEFAULT_CATEGORIES,
  DEFAULT_SETTINGS,
  DEFAULT_USERS,
  type AuditLogItem,
  type CategoryItem,
  type ProductRecord,
  type SystemSettings,
  type UserItem,
} from "@/types/inventory";
import {
  PLAN_PRESETS,
  type GlobalAuditLog,
  type PlanTier,
  type SaasDatabase,
  type Tenant,
} from "@/types/saas";
import { formatDateTime, formatTime } from "@/lib/barcode-utils";

export const SAAS_DB_KEY = "stoknet_saas_db_v1";
export const ACTIVE_TENANT_KEY = "stoknet_active_tenant_v1";

// Legacy single-tenant keys for seamless migration
const LEGACY_KEYS = {
  records: "stoknet_records_v2",
  categories: "stoknet_categories_v2",
  users: "stoknet_users_v2",
  settings: "stoknet_settings_v2",
  logs: "stoknet_logs_v2",
};

function readLegacy<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function slugify(text: string): string {
  return text
    .toLocaleLowerCase("tr-TR")
    .replace(/ğ/g, "g")
    .replace(/ü/g, "u")
    .replace(/ş/g, "s")
    .replace(/ı/g, "i")
    .replace(/ö/g, "o")
    .replace(/ç/g, "c")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || `firma-${Date.now()}`;
}

export function addDaysISO(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function createInitialSaasDb(): SaasDatabase {
  const nowStr = formatDateTime();
  const legacyRecords = readLegacy<ProductRecord[]>(LEGACY_KEYS.records, []);
  const legacyCategories = readLegacy<CategoryItem[]>(LEGACY_KEYS.categories, DEFAULT_CATEGORIES);
  const legacyUsers = readLegacy<UserItem[]>(LEGACY_KEYS.users, DEFAULT_USERS);
  const legacySettings = readLegacy<SystemSettings>(LEGACY_KEYS.settings, DEFAULT_SETTINGS);
  const legacyLogs = readLegacy<AuditLogItem[]>(LEGACY_KEYS.logs, []);

  const primaryTenant: Tenant = {
    id: "tenant_merkez",
    slug: "merkez-hirdavat",
    ad: "Merkez Hırdavat & Elektrik",
    sektor: "Hırdavat & Elektrik",
    yetkiliAdi: "Umut Erdoğan",
    telefon: "0532 000 00 00",
    eposta: "info@merkezhirdavat.com",
    plan: "Profesyonel",
    durum: "Aktif",
    abonelikBitis: addDaysISO(365),
    olusturmaTarihi: nowStr,
    limitler: { ...PLAN_PRESETS["Profesyonel"] },
    aylikOcrKullanim: legacyRecords.length,
    records: legacyRecords,
    categories: legacyCategories,
    users: legacyUsers,
    settings: legacySettings,
    auditLogs: legacyLogs,
  };

  const demoTenant: Tenant = {
    id: "tenant_yildiz",
    slug: "yildiz-yapi",
    ad: "Yıldız Yapı Market",
    sektor: "Yapı Market & Nalburiye",
    yetkiliAdi: "Ahmet Yılmaz",
    telefon: "0533 111 22 33",
    eposta: "depo@yildizyapi.com",
    plan: "Başlangıç",
    durum: "Deneme",
    abonelikBitis: addDaysISO(14),
    olusturmaTarihi: nowStr,
    limitler: { ...PLAN_PRESETS["Başlangıç"] },
    aylikOcrKullanim: 2,
    records: [
      {
        id: 1,
        barkod: "2900000000301",
        barkodTipi: "sistem",
        marka: "Bosch",
        urunAdi: "GSB 13 RE Darbeli Matkap",
        olcu: "600 W",
        stok: 12,
        kategori: "Hırdavat",
        urunGrubu: "El Aletleri",
        alisFiyati: 2150,
        satisFiyati: 2890,
        kullanici: "admin",
        olusturmaTarihi: nowStr,
      },
      {
        id: 2,
        barkod: "8690001234567",
        barkodTipi: "okunan",
        marka: "Kale Kilit",
        urunAdi: "164 BNE Bilyalı Silindir",
        olcu: "68 mm",
        stok: 45,
        kategori: "Hırdavat",
        urunGrubu: "Bağlantı Elemanları",
        alisFiyati: 320,
        satisFiyati: 460,
        kullanici: "admin",
        olusturmaTarihi: nowStr,
      },
    ],
    categories: DEFAULT_CATEGORIES,
    users: [
      { id: "u-y-admin", ad: "admin", pin: "1234", rol: "Yönetici", aktif: true },
      { id: "u-y-pers", ad: "depo1", pin: "1111", rol: "Personel", aktif: true },
    ],
    settings: { ...DEFAULT_SETTINGS },
    auditLogs: [],
  };

  return {
    tenants: [primaryTenant, demoTenant],
    superAdminPin: "9999",
    globalAnnouncement: "",
    maintenanceMode: false,
    globalAuditLogs: [
      {
        id: `glog_${Date.now()}`,
        tenantId: "system",
        tenantAd: "Sistem",
        kullanici: "Süper Admin",
        islem: "sistem_baslat",
        detay: "StokNet SaaS platformu başlatıldı",
        saat: formatTime(),
        tarih: nowStr,
      },
    ],
  };
}

export function loadSaasDb(): SaasDatabase {
  if (typeof window === "undefined") {
    return createInitialSaasDb();
  }
  try {
    const raw = window.localStorage.getItem(SAAS_DB_KEY);
    if (!raw) {
      const initial = createInitialSaasDb();
      window.localStorage.setItem(SAAS_DB_KEY, JSON.stringify(initial));
      return initial;
    }
    const parsed = JSON.parse(raw) as SaasDatabase;
    if (!parsed || !Array.isArray(parsed.tenants) || parsed.tenants.length === 0) {
      const initial = createInitialSaasDb();
      window.localStorage.setItem(SAAS_DB_KEY, JSON.stringify(initial));
      return initial;
    }
    return parsed;
  } catch {
    return createInitialSaasDb();
  }
}

export function saveSaasDb(db: SaasDatabase): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(SAAS_DB_KEY, JSON.stringify(db));
  } catch {
    // Storage quota error safeguard
  }
}

export function createNewTenant(input: {
  ad: string;
  sektor: string;
  yetkiliAdi: string;
  telefon: string;
  eposta: string;
  plan: PlanTier;
  adminPin?: string;
}): Tenant {
  const nowStr = formatDateTime();
  const baseSlug = slugify(input.ad);
  return {
    id: `tenant_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    slug: baseSlug,
    ad: input.ad.trim(),
    sektor: input.sektor.trim() || "Hırdavat & Genel",
    yetkiliAdi: input.yetkiliAdi.trim() || "Yönetici",
    telefon: input.telefon.trim(),
    eposta: input.eposta.trim(),
    plan: input.plan,
    durum: input.plan === "Başlangıç" ? "Deneme" : "Aktif",
    abonelikBitis: addDaysISO(input.plan === "Başlangıç" ? 14 : 365),
    olusturmaTarihi: nowStr,
    limitler: { ...PLAN_PRESETS[input.plan] },
    aylikOcrKullanim: 0,
    records: [],
    categories: DEFAULT_CATEGORIES.map((c) => ({ ...c, gruplar: [...c.gruplar] })),
    users: [
      {
        id: `u_${Date.now()}_admin`,
        ad: "admin",
        pin: (input.adminPin || "1234").trim(),
        rol: "Yönetici",
        aktif: true,
      },
    ],
    settings: { ...DEFAULT_SETTINGS },
    auditLogs: [],
  };
}

export function makeGlobalLog(
  tenantId: string,
  tenantAd: string,
  kullanici: string,
  islem: string,
  detay: string,
  hedefId?: number
): GlobalAuditLog {
  const now = new Date();
  return {
    id: `glog_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    tenantId,
    tenantAd,
    kullanici,
    islem,
    hedefId,
    detay,
    saat: formatTime(now),
    tarih: formatDateTime(now),
  };
}

