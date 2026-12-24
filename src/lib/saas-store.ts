import {
  DEFAULT_CATEGORIES,
  DEFAULT_SETTINGS,
  DEFAULT_STORAGE_ZONES,
  DEFAULT_USERS,
  type AuditLogItem,
  type CategoryItem,
  type ProductRecord,
  type StockMovement,
  type StorageZone,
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

export const SAAS_DB_KEY = "stoknet_saas_registry_v2";
export const LEGACY_SAAS_DB_KEY = "stoknet_saas_db_v1";
export const CUSTOMER_SESSION_KEY = "stoknet_customer_session_v1";
export const DEMO_TENANT_ID = "tenant_demo_showcase";

export const DEMO_CATEGORIES: CategoryItem[] = [
  {
    id: "demo-cat-elektrik",
    ad: "Elektrik & Aydınlatma",
    gruplar: ["LED Ampul & Projektör", "Şarjlı Lamba", "Kablo & Priz", "Sigorta & Şalt"],
  },
  {
    id: "demo-cat-hirdavat",
    ad: "Hırdavat & El Aletleri",
    gruplar: ["Matkap & Vidalama", "Pense & Anahtar", "Kesici & Aşındırıcı", "Ölçü Aletleri"],
  },
  {
    id: "demo-cat-baglanti",
    ad: "Bağlantı & Kilit",
    gruplar: ["Silindir & Kapı Kilidi", "Vida & Dübel", "Menteşe & Aksesuar"],
  },
  {
    id: "demo-cat-boya",
    ad: "Boya & Yapıştırıcı",
    gruplar: ["Silikon & Mastik", "Sprey Boya", "Yapıştırıcı & Bant"],
  },
  {
    id: "demo-cat-tesisat",
    ad: "Su & Tesisat",
    gruplar: ["Armatür & Musluk", "PPRC Boru & Ek Parça", "Vana & Flex Hortum"],
  },
];

export function createDemoTenant(): Tenant {
  const nowStr = formatDateTime();
  return {
    id: DEMO_TENANT_ID,
    slug: "demo-magaza",
    ad: "StokNet Canlı Demo Mağaza",
    sektor: "Hırdavat & Elektrik (Demo)",
    yetkiliAdi: "Demo Kullanıcı",
    telefon: "",
    eposta: "demo@stoknet.app",
    plan: "Profesyonel",
    durum: "Deneme",
    abonelikBitis: addDaysISO(365),
    olusturmaTarihi: nowStr,
    limitler: { ...PLAN_PRESETS["Profesyonel"] },
    aylikOcrKullanim: 0,
    records: [
      {
        id: 1,
        barkod: "2900000000301",
        barkodTipi: "sistem",
        marka: "Bosch",
        urunAdi: "GSB 13 RE Darbeli Matkap",
        olcu: "600 W",
        stok: 14,
        minStok: 5,
        kategori: "Hırdavat & El Aletleri",
        urunGrubu: "Matkap & Vidalama",
        konum: {
          zoneId: "zone-b1",
          zoneKod: "B-01",
          zoneAd: "Hırdavat & El Aletleri Rafı",
          rafNo: 2,
          bolmeNo: 1,
        },
        alisFiyati: 2150,
        satisFiyati: 2890,
        kullanici: "demo",
        olusturmaTarihi: nowStr,
        sonStokGirisTarihi: nowStr,
      },
      {
        id: 2,
        barkod: "8690001234567",
        barkodTipi: "okunan",
        marka: "Kale Kilit",
        urunAdi: "164 BNE Bilyalı Silindir",
        olcu: "68 mm",
        stok: 42,
        minStok: 10,
        kategori: "Bağlantı & Kilit",
        urunGrubu: "Silindir & Kapı Kilidi",
        konum: {
          zoneId: "zone-c1",
          zoneKod: "C-01",
          zoneAd: "Bağlantı & Kilit Çekmeceleri",
          rafNo: 1,
          bolmeNo: 3,
        },
        alisFiyati: 320,
        satisFiyati: 460,
        kullanici: "demo",
        olusturmaTarihi: nowStr,
        sonStokGirisTarihi: nowStr,
      },
      {
        id: 3,
        barkod: "8697412300891",
        barkodTipi: "okunan",
        marka: "Cata",
        urunAdi: "CT-4658 Slim LED Projektör",
        olcu: "50 W · Beyaz",
        stok: 4,
        minStok: 8,
        kategori: "Elektrik & Aydınlatma",
        urunGrubu: "LED Ampul & Projektör",
        konum: {
          zoneId: "zone-a1",
          zoneKod: "A-01",
          zoneAd: "Elektrik & Aydınlatma Reyonu",
          rafNo: 3,
          bolmeNo: 2,
        },
        alisFiyati: 185,
        satisFiyati: 275,
        kullanici: "demo",
        olusturmaTarihi: nowStr,
        sonStokGirisTarihi: nowStr,
      },
      {
        id: 4,
        barkod: "2900000000304",
        barkodTipi: "sistem",
        marka: "Selsil",
        urunAdi: "Genel Amaçlı Şeffaf Silikon",
        olcu: "280 ml",
        stok: 60,
        minStok: 15,
        kategori: "Boya & Yapıştırıcı",
        urunGrubu: "Silikon & Mastik",
        konum: {
          zoneId: "zone-p1",
          zoneKod: "P-01",
          zoneAd: "Boya & Kimyasal Palet Alanı",
          rafNo: 1,
          bolmeNo: 2,
        },
        alisFiyati: 72,
        satisFiyati: 115,
        kullanici: "demo",
        olusturmaTarihi: nowStr,
        sonStokGirisTarihi: nowStr,
      },
    ],
    categories: DEMO_CATEGORIES.map((c) => ({ ...c, gruplar: [...c.gruplar] })),
    storageZones: DEFAULT_STORAGE_ZONES.map((z) => ({ ...z })),
    movements: [
      {
        id: "mov_demo_1",
        productId: 1,
        barkod: "2900000000301",
        urunBaslik: "Bosch GSB 13 RE Darbeli Matkap",
        tip: "giris",
        miktar: 14,
        oncekiStok: 0,
        yeniStok: 14,
        konumMetni: "B-01 · Raf 2 · Göz 1",
        aciklama: "İlk depo girişi",
        kullanici: "demo",
        tarih: nowStr,
      },
      {
        id: "mov_demo_2",
        productId: 3,
        barkod: "8697412300891",
        urunBaslik: "Cata CT-4658 Slim LED Projektör",
        tip: "cikis",
        miktar: -6,
        oncekiStok: 10,
        yeniStok: 4,
        konumMetni: "A-01 · Raf 3 · Göz 2",
        aciklama: "Perakende satış çıkışı (kritik stok altı)",
        kullanici: "demo",
        tarih: nowStr,
      },
    ],
    users: [
      { id: "u-demo-admin", ad: "demo", pin: "1234", rol: "Yönetici", aktif: true },
    ],
    settings: { ...DEFAULT_SETTINGS },
    auditLogs: [],
  };
}

export function getTenantDbKey(tenantId: string): string {
  return `stoknet_tenant_db_${tenantId}`;
}

export interface TenantIsolatedDb {
  records: ProductRecord[];
  categories: CategoryItem[];
  storageZones?: StorageZone[];
  movements?: StockMovement[];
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
  tenants: Array<
    Omit<
      Tenant,
      "records" | "categories" | "storageZones" | "movements" | "users" | "settings" | "auditLogs"
    >
  >;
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

export function isSubscriptionExpired(abonelikBitis: string): boolean {
  if (!abonelikBitis || !/^\d{4}-\d{2}-\d{2}$/.test(abonelikBitis)) return false;
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  const todayIso = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  return abonelikBitis < todayIso;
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
    storageZones: DEFAULT_STORAGE_ZONES.map((z) => ({ ...z })),
    movements: [],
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
    storageZones: DEFAULT_STORAGE_ZONES.map((z) => ({ ...z })),
    movements: [],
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
  const loaded = readJson<TenantIsolatedDb>(getTenantDbKey(tenantId), {
    records: [],
    categories: DEFAULT_CATEGORIES.map((c) => ({ ...c, gruplar: [...c.gruplar] })),
    storageZones: DEFAULT_STORAGE_ZONES.map((z) => ({ ...z })),
    movements: [],
    users: DEFAULT_USERS.map((u) => ({ ...u })),
    settings: { ...DEFAULT_SETTINGS },
    auditLogs: [],
  });
  return {
    ...loaded,
    storageZones:
      Array.isArray(loaded.storageZones) && loaded.storageZones.length > 0
        ? loaded.storageZones
        : DEFAULT_STORAGE_ZONES.map((z) => ({ ...z })),
    movements: Array.isArray(loaded.movements) ? loaded.movements : [],
  };
}

export function deleteTenantIsolatedDb(tenantId: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(getTenantDbKey(tenantId));
  } catch {}
}

/**
 * Saves SaaS registry metadata separately from each company's isolated DB.
 */
export function saveSaasDb(db: SaasDatabase): void {
  if (typeof window === "undefined") return;
  try {
    const registry: SaasRegistryStored = {
      tenants: db.tenants.map((t) => {
        // Persist each tenant's own isolated DB under stoknet_tenant_db_<id>
        saveTenantIsolatedDb(t.id, {
          records: t.records,
          categories: t.categories,
          storageZones: t.storageZones,
          movements: t.movements,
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

/**
 * Loads SaaS registry and hydrates each company from its own isolated DB.
 * Automatically migrates from legacy single-blob storage if present.
 */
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
            limitler: {
              ...PLAN_PRESETS[meta.plan || "Başlangıç"],
              ...meta.limitler,
            },
            records: isolated.records,
            categories: isolated.categories,
            storageZones: isolated.storageZones || DEFAULT_STORAGE_ZONES.map((z) => ({ ...z })),
            movements: isolated.movements || [],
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

    // Check legacy v1 single-blob SaaS DB and migrate cleanly into isolated DBs
    const legacyV1 = window.localStorage.getItem(LEGACY_SAAS_DB_KEY);
    if (legacyV1) {
      const parsedV1 = JSON.parse(legacyV1) as SaasDatabase;
      if (parsedV1 && Array.isArray(parsedV1.tenants) && parsedV1.tenants.length > 0) {
        saveSaasDb(parsedV1);
        return parsedV1;
      }
    }

    const initial = createInitialSaasDb();
    saveSaasDb(initial);
    return initial;
  } catch {
    const initial = createInitialSaasDb();
    saveSaasDb(initial);
    return initial;
  }
}

export function createNewTenant(input: {
  ad: string;
  slug?: string;
  sektor: string;
  yetkiliAdi: string;
  telefon: string;
  eposta: string;
  plan: PlanTier;
  adminUser?: string;
  adminPin?: string;
}): Tenant {
  const nowStr = formatDateTime();
  const baseSlug = slugify(input.slug?.trim() || input.ad);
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
    storageZones: DEFAULT_STORAGE_ZONES.map((z) => ({ ...z })),
    movements: [],
    users: [
      {
        id: `u_${Date.now()}_admin`,
        ad: (input.adminUser || "admin").trim(),
        pin: (input.adminPin || "1234").trim(),
        rol: "Yönetici",
        aktif: true,
      },
    ],
    settings: { ...DEFAULT_SETTINGS },
    auditLogs: [],
  };
}

export function registerCustomerTenant(
  db: SaasDatabase,
  input: {
    yetkiliAdi: string;
    isletmeAdi: string;
    iletisim: string; // email or phone
    kullaniciAdi?: string;
    pin: string;
  }
): { ok: true; db: SaasDatabase; tenant: Tenant; user: UserItem } | { ok: false; error: string } {
  const yetkiliAdi = input.yetkiliAdi.trim();
  const isletmeAdi = input.isletmeAdi.trim();
  const iletisim = input.iletisim.trim();
  const kullaniciAdi = (input.kullaniciAdi || "admin").trim();
  const pin = input.pin.trim();

  if (!yetkiliAdi) return { ok: false, error: "Lütfen Ad Soyad bilgisini girin." };
  if (!isletmeAdi) return { ok: false, error: "Lütfen İşletme Adını girin." };
  if (!iletisim) return { ok: false, error: "Lütfen E-posta veya Telefon numaranızı girin." };
  if (pin.length < 4) return { ok: false, error: "PIN en az 4 karakter olmalıdır." };

  const isEmail = iletisim.includes("@");
  let baseSlug = slugify(isletmeAdi);
  let suffix = 2;
  while (db.tenants.some((t) => t.slug === baseSlug)) {
    baseSlug = `${slugify(isletmeAdi)}-${suffix}`;
    suffix += 1;
  }

  const created = createNewTenant({
    ad: isletmeAdi,
    slug: baseSlug,
    sektor: "Genel Depo & Mağaza",
    yetkiliAdi,
    telefon: isEmail ? "" : iletisim,
    eposta: isEmail ? iletisim : "",
    plan: "Başlangıç",
    adminUser: kullaniciAdi,
    adminPin: pin,
  });

  const nextDb: SaasDatabase = {
    ...db,
    tenants: [created, ...db.tenants],
    globalAuditLogs: [
      makeGlobalLog(
        created.id,
        created.ad,
        yetkiliAdi,
        "yeni_kayit",
        `Self-servis kayıt: ${created.slug} (${iletisim})`
      ),
      ...db.globalAuditLogs,
    ].slice(0, 250),
  };

  saveSaasDb(nextDb);
  return { ok: true, db: nextDb, tenant: created, user: created.users[0] };
}

export function authenticateCustomer(
  db: SaasDatabase,
  firmaKodu: string,
  kullaniciAdi: string,
  pin: string
): { ok: true; tenant: Tenant; user: UserItem } | { ok: false; error: string } {
  const cleanCode = firmaKodu.trim().toLocaleLowerCase("tr-TR");
  const cleanUser = kullaniciAdi.trim().toLocaleLowerCase("tr-TR");
  const cleanPin = pin.trim();

  if (!cleanCode) return { ok: false, error: "Lütfen Firma Kodunu girin." };
  if (!cleanUser) return { ok: false, error: "Lütfen Kullanıcı Adını girin." };
  if (!cleanPin) return { ok: false, error: "Lütfen PIN / Şifre girin." };

  const tenant = db.tenants.find(
    (t) =>
      t.slug.toLocaleLowerCase("tr-TR") === cleanCode ||
      t.id.toLocaleLowerCase("tr-TR") === cleanCode ||
      t.ad.toLocaleLowerCase("tr-TR") === cleanCode
  );

  if (!tenant) {
    return { ok: false, error: `"${firmaKodu}" koduna sahip bir firma bulunamadı.` };
  }

  if (tenant.durum === "Askıda") {
    return {
      ok: false,
      error: `${tenant.ad} hesabı şu anda askıya alınmıştır. Sistem yöneticinizle iletişime geçin.`,
    };
  }

  if (isSubscriptionExpired(tenant.abonelikBitis)) {
    return {
      ok: false,
      error: `${tenant.ad} aboneliğinin süresi (${tenant.abonelikBitis}) dolmuştur. Yenilemek için sistem yöneticinizle iletişime geçin.`,
    };
  }

  const user = tenant.users.find(
    (u) => u.ad.toLocaleLowerCase("tr-TR") === cleanUser
  );

  if (!user) {
    return { ok: false, error: "Bu firmada böyle bir kullanıcı adı bulunamadı." };
  }

  if (!user.aktif) {
    return { ok: false, error: "Bu kullanıcı hesabı pasif durumdadır." };
  }

  if (user.pin !== cleanPin) {
    return { ok: false, error: "Hatalı PIN / Şifre girdiniz." };
  }

  return { ok: true, tenant, user };
}

export function loadCustomerSession(): CustomerSession | null {
  return readJson<CustomerSession | null>(CUSTOMER_SESSION_KEY, null);
}

export function saveCustomerSession(tenantId: string, userId: string): void {
  if (typeof window === "undefined") return;
  try {
    const session: CustomerSession = {
      tenantId,
      userId,
      loggedInAt: formatDateTime(),
    };
    window.localStorage.setItem(CUSTOMER_SESSION_KEY, JSON.stringify(session));
  } catch {}
}

export function clearCustomerSession(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(CUSTOMER_SESSION_KEY);
  } catch {}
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
