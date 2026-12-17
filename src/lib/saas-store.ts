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
import { verifySSOToken, checkTenantSubscription } from "./auth/tenantVerification";

export const SAAS_DB_KEY = "stoknet_saas_registry_v2";
export const LEGACY_SAAS_DB_KEY = "stoknet_saas_db_v1";
export const CUSTOMER_SESSION_KEY = "stoknet_customer_session_v1";
export const ACTIVE_TENANT_KEY = "stoknet_active_tenant_v1";

export function getTenantDbKey(tenantId: string): string {
  return `stoknet_tenant_db_${tenantId}`;
}

export interface TenantIsolatedDb {
  records: ProductRecord[];
  categories: CategoryItem[];
  users: UserItem[];
  settings: SystemSettings;
  auditLogs: AuditLogItem[];
}

export interface CustomerSession {
  tenantId: string;
  userId: string;
  loggedInAt: string;
}

interface SaasRegistryStored {
  tenants: Array<Omit<Tenant, "records" | "categories" | "users" | "settings" | "auditLogs">>;
  superAdminPin: string;
  globalAnnouncement: string;
  maintenanceMode: boolean;
  globalAuditLogs: GlobalAuditLog[];
}

const LEGACY_KEYS = {
  records: "stoknet_records_v2",
  categories: "stoknet_categories_v2",
  users: "stoknet_users_v2",
  settings: "stoknet_settings_v2",
  logs: "stoknet_logs_v2",
};

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function slugify(text: string): string {
  return (
    text
      .toLocaleLowerCase("tr-TR")
      .replace(/ğ/g, "g")
      .replace(/ü/g, "u")
      .replace(/ş/g, "s")
      .replace(/ı/g, "i")
      .replace(/ö/g, "o")
      .replace(/ç/g, "c")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || `firma-${Date.now()}`
  );
}

export function addDaysISO(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export async function validateTenantAccess(reqHeaders: Headers): Promise<{ isValid: boolean; tenantId?: string; error?: string }> {
  const authHeader = reqHeaders.get('authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return { isValid: false, error: 'Yetkilendirme başlığı eksik veya hatalı.' };
  }

  const token = authHeader.split(' ')[1];

  try {
    const payload = verifySSOToken(token);
    const isActive = checkTenantSubscription(payload);
    
    if (!isActive) {
      return { isValid: false, error: 'Kiracı aboneliği aktif değil.' };
    }

    return { isValid: true, tenantId: payload.tenantId };
  } catch (err: any) {
    return { isValid: false, error: err.message || 'Kimlik doğrulama başarısız.' };
  }
}

export function createInitialSaasDb(): SaasDatabase {
  const nowStr = formatDateTime();
  const legacyRecords = readJson<ProductRecord[]>(LEGACY_KEYS.records, []);
  const legacyCategories = readJson<CategoryItem[]>(LEGACY_KEYS.categories, DEFAULT_CATEGORIES);
  const legacyUsers = readJson<UserItem[]>(LEGACY_KEYS.users, DEFAULT_USERS);
  const legacySettings = readJson<SystemSettings>(LEGACY_KEYS.settings, DEFAULT_SETTINGS);
  const legacyLogs = readJson<AuditLogItem[]>(LEGACY_KEYS.logs, []);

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
      { id: "u-y-admin", ad: "admin", pin: "2222", rol: "Yönetici", aktif: true },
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
        detay: "StokNet SaaS izole çoklu firma veritabanları oluşturuldu",
        saat: formatTime(),
        tarih: nowStr,
      },
    ],
  };
}

export function saveTenantIsolatedDb(tenantId: string, data: TenantIsolatedDb): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(getTenantDbKey(tenantId), JSON.stringify(data));
  } catch {
    // Storage quota safeguard
  }
}

export function loadTenantIsolatedDb(tenantId: string): TenantIsolatedDb {
  return readJson<TenantIsolatedDb>(getTenantDbKey(tenantId), {
    records: [],
    categories: DEFAULT_CATEGORIES.map((c) => ({ ...c, gruplar: [...c.gruplar] })),
    users: DEFAULT_USERS.map((u) => ({ ...u })),
    settings: { ...DEFAULT_SETTINGS },
    auditLogs: [],
  });
}

export function deleteTenantIsolatedDb(tenantId: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(getTenantDbKey(tenantId));
  } catch {}
}

export function saveSaasDb(db: SaasDatabase): void {
  if (typeof window === "undefined") return;
  try {
    const registry: SaasRegistryStored = {
      tenants: db.tenants.map((t) => {
        saveTenantIsolatedDb(t.id, {
          records: t.records,
          categories: t.categories,
          users: t.users,
          settings: t.settings,
          auditLogs: t.auditLogs,
        });
        return {
          id: t.id,
          slug: t.slug,
          ad: t.ad,
          sektor: t.sektor,
          yetkiliAdi: t.yetkiliAdi,
          telefon: t.telefon,
          eposta: t.eposta,
          plan: t.plan,
          durum: t.durum,
          abonelikBitis: t.abonelikBitis,
          olusturmaTarihi: t.olusturmaTarihi,
          limitler: t.limitler,
          aylikOcrKullanim: t.aylikOcrKullanim,
        };
      }),
      superAdminPin: db.superAdminPin,
      globalAnnouncement: db.globalAnnouncement,
      maintenanceMode: db.maintenanceMode,
      globalAuditLogs: db.globalAuditLogs,
    };

    window.localStorage.setItem(SAAS_DB_KEY, JSON.stringify(registry));
  } catch {
    // Storage quota safeguard
  }
}

export function loadSaasDb(): SaasDatabase {
  if (typeof window === "undefined") {
    return createInitialSaasDb();
  }
  try {
    const rawRegistry = window.localStorage.getItem(SAAS_DB_KEY);
    if (rawRegistry) {
      const parsed = JSON.parse(rawRegistry) as SaasRegistryStored;
      if (parsed && Array.isArray(parsed.tenants) && parsed.tenants.length > 0) {
        const hydratedTenants: Tenant[] = parsed.tenants.map((meta) => {
          const isolated = loadTenantIsolatedDb(meta.id);
          return {
            ...meta,
            records: isolated.records,
            categories: isolated.categories,
            users: isolated.users,
            settings: isolated.settings,
            auditLogs: isolated.auditLogs,
          };
        });
        return {
          tenants: hydratedTenants,
          superAdminPin: parsed.superAdminPin || "9999",
          globalAnnouncement: parsed.globalAnnouncement || "",
          maintenanceMode: Boolean(parsed.maintenanceMode),
          globalAuditLogs: parsed.globalAuditLogs || [],
        };
      }
    }
    return createInitialSaasDb();
  } catch {
    return createInitialSaasDb();
  }
}
