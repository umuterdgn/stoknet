"use client";

import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import Link from "next/link";
import {
  Camera,
  ClipboardList,
  Settings,
  Smartphone,
  QrCode,
  RefreshCw,
  Image as ImageIcon,
  Tag,
  Check,
  ChevronLeft,
  ChevronRight,
  FastForward,
  Pencil,
  Plus,
  Minus,
  Loader2,
  User,
  CheckCircle2,
  AlertCircle,
  X,
  ShieldCheck,
  Building2,
  Megaphone,
  Lock,
  Wrench,
  LogOut,
} from "lucide-react";

import {
  DEFAULT_USERS,
  EMPTY_DRAFT,
  type AuditLogItem,
  type CategoryItem,
  type ProductRecord,
  type SystemSettings,
  type UserItem,
  type UserRole,
  type WizardDraft,
} from "@/types/inventory";
import type { SaasDatabase, Tenant } from "@/types/saas";
import {
  SAAS_DB_KEY,
  clearCustomerSession,
  getTenantDbKey,
  loadCustomerSession,
  loadSaasDb,
  makeGlobalLog,
  saveCustomerSession,
  saveSaasDb,
} from "@/lib/saas-store";
import {
  compressImage,
  exportToExcel,
  formatDateTime,
  formatPrice,
  formatTime,
  generateEAN13,
  getTodayPrefix,
  importFromExcel,
  parsePrice,
} from "@/lib/barcode-utils";
import { scanBarcodeLocally, scanLabelLocally } from "@/lib/local-ocr";
import {
  checkSheetsConfig,
  saveRecordToSheets,
  syncAllToSheets,
  type SheetsConfigStatus,
} from "@/actions/save-to-sheets";
import { LiveCameraBox, type LiveCameraHandle } from "@/components/LiveCameraBox";
import { RecordsTab } from "@/components/RecordsTab";
import { SystemTab } from "@/components/SystemTab";
import { QrCodeModal } from "@/components/QrCodeModal";
import { LabelPrintModal } from "@/components/LabelPrintModal";
import { CustomerLoginScreen } from "@/components/CustomerLoginScreen";
import { DashboardSkeleton } from "@/components/StateVisualizer";

type ActiveTab = "giris" | "kayitlar" | "sistem";
type WizardStep = 1 | 2 | 3 | 4 | 5 | 6;

const STEP_META: Array<{ num: WizardStep; label: string }> = [
  { num: 1, label: "Barkod" },
  { num: 2, label: "Marka/Ad" },
  { num: 3, label: "Stok" },
  { num: 4, label: "Kategori" },
  { num: 5, label: "Fiyat" },
  { num: 6, label: "Kontrol" },
];

export default function StokNetApp() {
  const [mounted, setMounted] = useState(false);
  const [activeTab, setActiveTab] = useState<ActiveTab>("giris");
  const [step, setStep] = useState<WizardStep>(1);

  // Multi-Tenant SaaS Database & Auth Session state
  const [db, setDb] = useState<SaasDatabase | null>(null);
  const [activeTenantId, setActiveTenantId] = useState<string>("");
  const [activeUserId, setActiveUserId] = useState<string>("");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [urlTenantSlug, setUrlTenantSlug] = useState("");

  // Wizard draft
  const [draft, setDraft] = useState<WizardDraft>(EMPTY_DRAFT);

  // UI & async states
  const [isOcrLoading, setIsOcrLoading] = useState(false);
  const [ocrMessage, setOcrMessage] = useState<string | null>(null);
  const [ocrProgress, setOcrProgress] = useState<number>(0);
  const [isSavingRecord, setIsSavingRecord] = useState(false);
  const [isSyncingSheets, setIsSyncingSheets] = useState(false);
  const [sheetsConfig, setSheetsConfig] = useState<SheetsConfigStatus | null>(null);
  const [toast, setToast] = useState<{ text: string; type: "success" | "error" | "info" } | null>(
    null
  );
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [printRecords, setPrintRecords] = useState<ProductRecord[]>([]);
  const [appOrigin, setAppOrigin] = useState("http://localhost:3000");

  // Camera & file input refs
  const barcodeCamRef = useRef<LiveCameraHandle | null>(null);
  const ocrCamRef = useRef<LiveCameraHandle | null>(null);
  const barcodeFileRef = useRef<HTMLInputElement | null>(null);
  const ocrCameraFileRef = useRef<HTMLInputElement | null>(null);
  const ocrGalleryFileRef = useRef<HTMLInputElement | null>(null);
  const productPhotoCamRef = useRef<HTMLInputElement | null>(null);
  const productPhotoGalleryRef = useRef<HTMLInputElement | null>(null);

  const showToast = useCallback(
    (text: string, type: "success" | "error" | "info" = "success") => {
      setToast({ text, type });
      setTimeout(() => {
        setToast((prev) => (prev?.text === text ? null : prev));
      }, 3400);
    },
    []
  );

  // Hydrate SaaS DB & check Customer Login Session on mount
  useEffect(() => {
    const loaded = loadSaasDb();
    setDb(loaded);

    let slugParam = "";
    if (typeof window !== "undefined") {
      setAppOrigin(window.location.origin);
      const params = new URLSearchParams(window.location.search);
      slugParam = params.get("tenant") || "";
      setUrlTenantSlug(slugParam);
    }

    const session = loadCustomerSession();
    if (session) {
      const matchedTenant = loaded.tenants.find((t) => t.id === session.tenantId);
      const matchedUser = matchedTenant?.users.find(
        (u) => u.id === session.userId && u.aktif
      );
      const slugMatches =
        !slugParam ||
        matchedTenant?.slug === slugParam ||
        matchedTenant?.id === slugParam;

      if (matchedTenant && matchedUser && slugMatches) {
        setActiveTenantId(matchedTenant.id);
        setActiveUserId(matchedUser.id);
        setIsLoggedIn(true);
      } else if (slugParam) {
        // URL points to a different tenant -> require login for that tenant
        setIsLoggedIn(false);
      }
    }

    setMounted(true);

    checkSheetsConfig()
      .then((cfg) => setSheetsConfig(cfg))
      .catch(() => {});

    const onStorage = (e: StorageEvent) => {
      if (e.key === SAAS_DB_KEY || (e.key && e.key.startsWith("stoknet_tenant_db_"))) {
        setDb(loadSaasDb());
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const activeTenant: Tenant | null = useMemo(() => {
    if (!db || db.tenants.length === 0) return null;
    return db.tenants.find((t) => t.id === activeTenantId) || db.tenants[0];
  }, [db, activeTenantId]);

  const activeUser: UserItem = useMemo(() => {
    if (!activeTenant) return DEFAULT_USERS[0];
    return (
      activeTenant.users.find((u) => u.id === activeUserId && u.aktif) ||
      activeTenant.users.find((u) => u.aktif) ||
      activeTenant.users[0] ||
      DEFAULT_USERS[0]
    );
  }, [activeTenant, activeUserId]);

  const mutateTenant = useCallback(
    (
      updater: (tenant: Tenant) => Tenant,
      globalLog?: { islem: string; detay: string; hedefId?: number }
    ) => {
      setDb((prev) => {
        if (!prev || !activeTenant) return prev;
        const updatedTenants = prev.tenants.map((t) =>
          t.id === activeTenant.id ? updater(t) : t
        );
        const nextDb: SaasDatabase = {
          ...prev,
          tenants: updatedTenants,
          globalAuditLogs: globalLog
            ? [
                makeGlobalLog(
                  activeTenant.id,
                  activeTenant.ad,
                  activeUser.ad,
                  globalLog.islem,
                  globalLog.detay,
                  globalLog.hedefId
                ),
                ...prev.globalAuditLogs,
              ].slice(0, 250)
            : prev.globalAuditLogs,
        };
        saveSaasDb(nextDb);
        return nextDb;
      });
    },
    [activeTenant, activeUser.ad]
  );

  const records = useMemo(() => activeTenant?.records || [], [activeTenant]);
  const categories = useMemo(() => activeTenant?.categories || [], [activeTenant]);
  const users = useMemo(() => activeTenant?.users || DEFAULT_USERS, [activeTenant]);
  const settings = activeTenant?.settings;
  const auditLogs = useMemo(() => activeTenant?.auditLogs || [], [activeTenant]);

  const nextRowId = useMemo(
    () => (records.length > 0 ? Math.max(...records.map((r) => r.id)) + 1 : 1),
    [records]
  );

  const todayCount = useMemo(() => {
    const today = getTodayPrefix();
    return records.filter((r) => r.olusturmaTarihi.startsWith(today)).length;
  }, [records]);

  const hasDraft = useMemo(
    () =>
      Boolean(
        draft.barkod ||
          draft.marka ||
          draft.urunAdi ||
          draft.olcu ||
          draft.kategori ||
          draft.alisFiyati ||
          draft.satisFiyati ||
          draft.fotograf
      ),
    [draft]
  );

  const tenantQrUrl = activeTenant
    ? `${appOrigin}/?tenant=${encodeURIComponent(activeTenant.slug)}`
    : appOrigin;

  const appendTenantLog = useCallback(
    (
      tenant: Tenant,
      islem: AuditLogItem["islem"],
      detay: string,
      hedefId?: number
    ): AuditLogItem[] => {
      const now = new Date();
      const entry: AuditLogItem = {
        id: `log_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        kullanici: activeUser.ad,
        islem,
        hedefId,
        detay,
        saat: formatTime(now),
        tarih: formatDateTime(now),
      };
      return [entry, ...tenant.auditLogs].slice(0, 100);
    },
    [activeUser.ad]
  );

  const readAndCompressFile = async (file: File): Promise<string> => {
    const raw = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = () => reject(new Error("Dosya okunamadı"));
      reader.readAsDataURL(file);
    });
    return compressImage(raw, 640, 480, 0.55);
  };

  // Local OCR is 100% free & unlimited (runs in browser Web Worker; zero API cost / zero quota)
  const logLocalOcrUsage = (detail: string) => {
    mutateTenant(
      (t) => ({ ...t, aylikOcrKullanim: t.aylikOcrKullanim + 1 }),
      { islem: "yerel_ocr", detay: detail }
    );
  };

  // Auto-fill missing fields if scanned barcode matches an existing product in this company's DB
  const applyBarcodeMatchFromDb = useCallback(
    (code: string) => {
      const existing = records.find((r) => r.barkod === code);
      if (!existing) return false;
      setDraft((prev) => ({
        ...prev,
        barkod: code,
        barkodTipi: "okunan",
        marka: prev.marka.trim() ? prev.marka : existing.marka === "Markasız" ? "" : existing.marka,
        urunAdi: prev.urunAdi.trim() ? prev.urunAdi : existing.urunAdi,
        olcu: prev.olcu.trim() ? prev.olcu : existing.olcu,
        kategori: prev.kategori.trim() ? prev.kategori : existing.kategori,
        urunGrubu: prev.urunGrubu.trim() ? prev.urunGrubu : existing.urunGrubu,
        alisFiyati:
          prev.alisFiyati.trim() || existing.alisFiyati === null
            ? prev.alisFiyati
            : String(existing.alisFiyati),
        satisFiyati:
          prev.satisFiyati.trim() || existing.satisFiyati === null
            ? prev.satisFiyati
            : String(existing.satisFiyati),
      }));
      return true;
    },
    [records]
  );

  // STEP 1: Barcode handlers
  const handleBarcodeDetected = useCallback(
    (code: string) => {
      const matched = applyBarcodeMatchFromDb(code);
      if (!matched) {
        setDraft((prev) => ({ ...prev, barkod: code, barkodTipi: "okunan" }));
      }
      showToast(
        matched
          ? `Barkod okundu (${code}) ve kayıtlı ürün bilgileri dolduruldu!`
          : `Barkod okundu: ${code}`,
        "success"
      );
    },
    [applyBarcodeMatchFromDb, showToast]
  );

  const handleGenerateSystemBarcode = () => {
    const seq = draft.editingId || nextRowId;
    const generated = generateEAN13(settings?.barkodOneki || "290", seq + 300);
    setDraft((prev) => ({
      ...prev,
      barkod: generated,
      barkodTipi: "sistem",
    }));
    mutateTenant(
      (t) => ({
        ...t,
        auditLogs: appendTenantLog(t, "barkod_uret", generated, draft.editingId || nextRowId),
      }),
      { islem: "barkod_uret", detay: generated, hedefId: draft.editingId || nextRowId }
    );
    showToast(`Sistem barkodu üretildi: ${generated}`, "info");
  };

  const runBarcodeOcr = async (rawOrCompressed: string) => {
    setIsOcrLoading(true);
    setOcrProgress(10);
    setOcrMessage("Barkod cihaz içinde okunuyor...");
    try {
      const code = await scanBarcodeLocally(rawOrCompressed, (pct, msg) => {
        setOcrProgress(pct);
        setOcrMessage(msg);
      });
      if (code) {
        logLocalOcrUsage(`Yerel Barkod OCR: ${code}`);
        const matched = applyBarcodeMatchFromDb(code);
        if (!matched) {
          setDraft((prev) => ({ ...prev, barkod: code, barkodTipi: "okunan" }));
        }
        showToast(
          matched
            ? `Barkod okundu (${code}) ve kayıtlı ürün bilgileri dolduruldu!`
            : `Barkod okundu: ${code}`,
          "success"
        );
      } else {
        showToast("Görüntüde okunabilir barkod bulunamadı.", "error");
      }
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "Barkod okunamadı.", "error");
    } finally {
      setIsOcrLoading(false);
      setOcrMessage(null);
      setOcrProgress(0);
    }
  };

  const handleBarcodePhotoCapture = async () => {
    const frame = barcodeCamRef.current?.captureFrame();
    if (!frame) {
      barcodeFileRef.current?.click();
      return;
    }
    await runBarcodeOcr(frame);
  };

  const handleBarcodeFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const compressed = await readAndCompressFile(file);
      await runBarcodeOcr(compressed);
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "Görsel okunamadı.", "error");
    }
  };

  // STEP 2: 100% Free, Quota-Free, On-Device Local OCR (fills only missing fields!)
  const runProductLabelOcr = async (imageDataUrl: string) => {
    setIsOcrLoading(true);
    setOcrProgress(8);
    setOcrMessage("Etiket cihaz içinde okunuyor (ücretsiz & sınırsız)...");
    try {
      const [res, thumb] = await Promise.all([
        scanLabelLocally(imageDataUrl, records, (pct, msg) => {
          setOcrProgress(pct);
          setOcrMessage(msg);
        }),
        compressImage(imageDataUrl, 480, 360, 0.5),
      ]);

      logLocalOcrUsage(`Yerel OCR: ${res.marka || ""} ${res.urunAdi || ""}`.trim() || "Tarama");

      // Check if detected barcode matches an existing product in this company's DB
      const matchedExisting = res.barkod
        ? records.find((r) => r.barkod === res.barkod)
        : undefined;

      // Only fill missing fields so user's manual entries are never overwritten
      setDraft((prev) => ({
        ...prev,
        marka:
          prev.marka.trim() ||
          res.marka ||
          (matchedExisting && matchedExisting.marka !== "Markasız" ? matchedExisting.marka : ""),
        urunAdi: prev.urunAdi.trim() || res.urunAdi || matchedExisting?.urunAdi || "",
        olcu: prev.olcu.trim() || res.olcu || matchedExisting?.olcu || "",
        barkod: prev.barkod.trim() || res.barkod || "",
        barkodTipi: prev.barkod.trim()
          ? prev.barkodTipi
          : res.barkod
            ? "okunan"
            : prev.barkodTipi,
        kategori: prev.kategori.trim() || matchedExisting?.kategori || "",
        urunGrubu: prev.urunGrubu.trim() || matchedExisting?.urunGrubu || "",
        fotograf: prev.fotograf || thumb,
      }));

      if (res.marka || res.urunAdi || res.olcu || res.barkod) {
        showToast("Eksik alanlar yerel OCR ile otomatik dolduruldu!", "success");
      } else {
        showToast("Fotoğraf eklendi, net metin okunamadı — elle düzenleyebilirsiniz.", "info");
      }
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "Yerel OCR hatası oluştu.", "error");
    } finally {
      setIsOcrLoading(false);
      setOcrMessage(null);
      setOcrProgress(0);
    }
  };

  const handleOcrLiveCapture = async () => {
    const frame = ocrCamRef.current?.captureFrame();
    if (!frame) {
      ocrCameraFileRef.current?.click();
      return;
    }
    await runProductLabelOcr(frame);
  };

  const handleOcrFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const compressed = await readAndCompressFile(file);
      await runProductLabelOcr(compressed);
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "Dosya işlenemedi.", "error");
    }
  };

  const handleProductPhotoSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const compressed = await readAndCompressFile(file);
      setDraft((prev) => ({ ...prev, fotograf: compressed }));
      showToast("Ürün fotoğrafı eklendi.", "success");
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "Fotoğraf eklenemedi.", "error");
    }
  };

  // STEP 4: Category & Group helpers
  const selectedCategoryObj = useMemo(
    () => categories.find((c) => c.ad === draft.kategori) || null,
    [categories, draft.kategori]
  );

  const handleAddCategory = () => {
    const name = window.prompt("Yeni kategori adı:");
    if (!name || !name.trim()) return;
    const clean = name.trim();
    if (categories.some((c) => c.ad.toLowerCase() === clean.toLowerCase())) {
      showToast("Bu kategori zaten mevcut.", "info");
      return;
    }
    const newCat: CategoryItem = {
      id: `cat_${Date.now()}`,
      ad: clean,
      gruplar: [],
    };
    mutateTenant((t) => ({ ...t, categories: [...t.categories, newCat] }));
    setDraft((prev) => ({ ...prev, kategori: clean, urunGrubu: "" }));
    showToast(`Kategori eklendi: ${clean}`, "success");
  };

  const handleAddGroupToCategory = (catId: string) => {
    const target = categories.find((c) => c.id === catId);
    if (!target) return;
    const groupName = window.prompt(`"${target.ad}" kategorisine yeni ürün grubu:`);
    if (!groupName || !groupName.trim()) return;
    const clean = groupName.trim();
    mutateTenant((t) => ({
      ...t,
      categories: t.categories.map((c) =>
        c.id === catId && !c.gruplar.includes(clean)
          ? { ...c, gruplar: [...c.gruplar, clean] }
          : c
      ),
    }));
    if (draft.kategori === target.ad) {
      setDraft((prev) => ({ ...prev, urunGrubu: clean }));
    }
    showToast(`Grup eklendi: ${clean}`, "success");
  };

  const handleRenameCategory = (catId: string) => {
    const target = categories.find((c) => c.id === catId);
    if (!target) return;
    const nextName = window.prompt("Kategori adını düzenle:", target.ad);
    if (!nextName || !nextName.trim()) return;
    const clean = nextName.trim();
    mutateTenant((t) => ({
      ...t,
      categories: t.categories.map((c) => (c.id === catId ? { ...c, ad: clean } : c)),
    }));
    if (draft.kategori === target.ad) {
      setDraft((prev) => ({ ...prev, kategori: clean }));
    }
  };

  const handleRenameGroup = (catId: string, oldGroup: string) => {
    const nextName = window.prompt("Grup adını düzenle:", oldGroup);
    if (!nextName || !nextName.trim()) return;
    const clean = nextName.trim();
    mutateTenant((t) => ({
      ...t,
      categories: t.categories.map((c) =>
        c.id === catId
          ? { ...c, gruplar: c.gruplar.map((g) => (g === oldGroup ? clean : g)) }
          : c
      ),
    }));
    if (draft.urunGrubu === oldGroup) {
      setDraft((prev) => ({ ...prev, urunGrubu: clean }));
    }
  };

  // STEP 6: Final Save (Enforces SaaS product limit + Auto Google Sheets Sync)
  const handleSaveRecord = async () => {
    if (isSavingRecord || !activeTenant || !settings) return;

    const isEditing = draft.editingId !== null;
    if (!isEditing && records.length >= activeTenant.limitler.maksUrun) {
      showToast(
        `Plan ürün limitine ulaştınız (${activeTenant.limitler.maksUrun} ürün). Süper Admin üzerinden limit artırabilirsiniz.`,
        "error"
      );
      return;
    }

    setIsSavingRecord(true);
    const targetId = draft.editingId ?? nextRowId;
    const nowStr = formatDateTime();

    let finalBarcode = draft.barkod.trim();
    let finalBarcodeType = draft.barkodTipi;

    if (!finalBarcode) {
      finalBarcode = generateEAN13(settings.barkodOneki || "290", targetId + 300);
      finalBarcodeType = "sistem";
    }

    const existing = isEditing ? records.find((r) => r.id === targetId) : undefined;

    const record: ProductRecord = {
      id: targetId,
      barkod: finalBarcode,
      barkodTipi: finalBarcodeType,
      marka: draft.marka.trim() || "Markasız",
      urunAdi: draft.urunAdi.trim(),
      olcu: draft.olcu.trim(),
      stok: Math.max(0, Number(draft.stok) || 0),
      kategori: draft.kategori.trim(),
      urunGrubu: draft.urunGrubu.trim(),
      alisFiyati: parsePrice(draft.alisFiyati),
      satisFiyati: parsePrice(draft.satisFiyati),
      fotograf: draft.fotograf || undefined,
      kullanici: activeUser.ad,
      olusturmaTarihi: existing?.olusturmaTarihi || nowStr,
      guncellemeTarihi: isEditing ? nowStr : undefined,
    };

    const nextRecords = isEditing
      ? records.map((r) => (r.id === targetId ? record : r))
      : [...records, record];

    const logDetail = JSON.stringify({
      marka: record.marka,
      urun_adi: record.urunAdi || null,
      stok: record.stok,
      barkod: record.barkod,
    });

    mutateTenant(
      (t) => ({
        ...t,
        records: nextRecords,
        auditLogs: appendTenantLog(t, isEditing ? "guncelle" : "kaydet", logDetail, targetId),
      }),
      {
        islem: isEditing ? "guncelle" : "kaydet",
        detay: logDetail,
        hedefId: targetId,
      }
    );

    // Sync with Google Sheets automatically if enabled in tenant plan & configured
    const targetSheetId = settings.googleSheetId || sheetsConfig?.defaultSheetId || "";
    let sheetsSyncedMsg = "";
    if (
      activeTenant.limitler.sheetsSenkron &&
      sheetsConfig?.hasServiceAccount &&
      targetSheetId
    ) {
      try {
        const res = isEditing
          ? await syncAllToSheets(nextRecords, targetSheetId, settings.googleSheetSayfa)
          : await saveRecordToSheets(record, targetSheetId, settings.googleSheetSayfa);
        if (res.success) {
          mutateTenant((t) => ({
            ...t,
            settings: { ...t.settings, sonSheetsSenkron: formatTime() },
          }));
          sheetsSyncedMsg = " + Google E-Tablo";
        }
      } catch {
        // Local record already saved
      }
    }

    setDraft(EMPTY_DRAFT);
    setStep(1);
    setIsSavingRecord(false);
    showToast(
      isEditing
        ? `Satır #${targetId} güncellendi${sheetsSyncedMsg}!`
        : `Satır #${targetId} kaydedildi${sheetsSyncedMsg}!`,
      "success"
    );
  };

  // Edit / Delete from RecordsTab
  const handleEditRecord = (record: ProductRecord) => {
    setDraft({
      editingId: record.id,
      barkod: record.barkod,
      barkodTipi: record.barkodTipi,
      marka: record.marka === "Markasız" ? "" : record.marka,
      urunAdi: record.urunAdi,
      olcu: record.olcu,
      stok: record.stok,
      kategori: record.kategori,
      urunGrubu: record.urunGrubu,
      alisFiyati: record.alisFiyati !== null ? String(record.alisFiyati) : "",
      satisFiyati: record.satisFiyati !== null ? String(record.satisFiyati) : "",
      fotograf: record.fotograf || "",
    });
    setActiveTab("giris");
    setStep(6);
  };

  const handleDeleteRecord = (record: ProductRecord) => {
    const ok = window.confirm(`#${record.id} (${record.marka} ${record.urunAdi}) silinsin mi?`);
    if (!ok) return;
    mutateTenant(
      (t) => ({
        ...t,
        records: t.records.filter((r) => r.id !== record.id),
        auditLogs: appendTenantLog(t, "sil", `${record.marka} ${record.urunAdi}`, record.id),
      }),
      { islem: "sil", detay: `${record.marka} ${record.urunAdi}`, hedefId: record.id }
    );
    if (draft.editingId === record.id) {
      setDraft(EMPTY_DRAFT);
      setStep(1);
    }
    showToast(`#${record.id} silindi.`, "info");
  };

  const handleCancelEdit = () => {
    setDraft(EMPTY_DRAFT);
    setStep(1);
    showToast("Düzenleme iptal edildi.", "info");
  };

  // Excel export handler (checks tenant feature flag)
  const handleExportExcel = (list?: ProductRecord[]) => {
    if (!activeTenant) return;
    if (!activeTenant.limitler.excelDisaAktar) {
      showToast("Excel dışa aktarma özelliği paketinizde kapalı.", "error");
      return;
    }
    const target = list ?? records;
    if (target.length === 0) {
      showToast("Excel için dışa aktarılacak kayıt yok.", "info");
      return;
    }
    exportToExcel(target, `${activeTenant.slug}-urunler.xlsx`);
    mutateTenant((t) => ({
      ...t,
      settings: { ...t.settings, sonExcelGuncelleme: formatTime() },
    }));
    showToast(`Excel indirildi (${target.length} kayıt).`, "success");
  };

  // Excel import handler: imports rows directly into the company's isolated DB
  const handleImportExcel = async (file: File) => {
    if (!activeTenant || !settings) return;
    try {
      const imported = await importFromExcel(
        file,
        nextRowId,
        settings.barkodOneki || "290",
        activeUser.ad
      );
      if (imported.length === 0) {
        showToast("Excel dosyasında içe aktarılacak uygun ürün satırı bulunamadı.", "error");
        return;
      }
      const remaining = activeTenant.limitler.maksUrun - records.length;
      if (remaining <= 0) {
        showToast(
          `Plan ürün limitine ulaştınız (${activeTenant.limitler.maksUrun} ürün).`,
          "error"
        );
        return;
      }
      const toAdd = imported.slice(0, remaining);
      mutateTenant(
        (t) => ({
          ...t,
          records: [...t.records, ...toAdd],
          auditLogs: appendTenantLog(
            t,
            "kaydet",
            `Excel içe aktarma: ${toAdd.length} ürün (${file.name})`
          ),
        }),
        { islem: "excel_ice_aktar", detay: `${toAdd.length} ürün (${file.name})` }
      );
      showToast(`${toAdd.length} ürün Excel'den firma veritabanına aktarıldı!`, "success");
    } catch (err: unknown) {
      showToast(
        err instanceof Error ? err.message : "Excel dosyası okunurken hata oluştu.",
        "error"
      );
    }
  };

  const handlePrintLabels = (items: ProductRecord[]) => {
    if (!activeTenant) return;
    if (!activeTenant.limitler.etiketPdf) {
      showToast("Etiket PDF özelliği paketinizde kapalı.", "error");
      return;
    }
    setPrintRecords(items);
  };

  // System Tab: Save & Sync Settings
  const handleSaveAndSyncSettings = async (nextSettings: SystemSettings) => {
    if (!activeTenant) return;
    mutateTenant(
      (t) => ({
        ...t,
        settings: nextSettings,
        auditLogs: appendTenantLog(
          t,
          "ayar",
          `onek:${nextSettings.barkodOneki}, sayfa:${nextSettings.googleSheetSayfa}`
        ),
      }),
      {
        islem: "ayar",
        detay: `onek:${nextSettings.barkodOneki}, sayfa:${nextSettings.googleSheetSayfa}`,
      }
    );

    if (!activeTenant.limitler.sheetsSenkron) {
      showToast("Ayarlar kaydedildi. (Google E-Tablo senkronu Profesyonel/Kurumsal planlarda aktiftir)", "info");
      return;
    }

    const targetSheetId = nextSettings.googleSheetId || sheetsConfig?.defaultSheetId || "";
    if (!sheetsConfig?.hasServiceAccount) {
      showToast("Ayarlar kaydedildi. (Google E-Tablo senkronu için .env servis hesabı gerekli)", "info");
      return;
    }
    if (!targetSheetId) {
      showToast("Ayarlar kaydedildi. (Senkron için Google E-Tablo ID veya URL girin)", "info");
      return;
    }

    setIsSyncingSheets(true);
    try {
      const res = await syncAllToSheets(records, targetSheetId, nextSettings.googleSheetSayfa);
      if (res.success) {
        const nowTime = formatTime();
        mutateTenant(
          (t) => ({
            ...t,
            settings: { ...t.settings, sonSheetsSenkron: nowTime },
            auditLogs: appendTenantLog(
              t,
              "senkronla",
              `${records.length} kayıt Google E-Tabloya aktarıldı`
            ),
          }),
          { islem: "senkronla", detay: `${records.length} kayıt Google E-Tabloya aktarıldı` }
        );
        showToast(res.message || "Google E-Tablo senkronize edildi!", "success");
      } else {
        showToast(res.error || "Google E-Tablo senkronu başarısız.", "error");
      }
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "Senkron hatası.", "error");
    } finally {
      setIsSyncingSheets(false);
    }
  };

  // User Management handlers (enforces max users limit)
  const handleAddUser = (ad: string, pin: string, rol: UserRole) => {
    if (!activeTenant) return;
    if (users.length >= activeTenant.limitler.maksKullanici) {
      showToast(
        `Plan kullanıcı limitine ulaştınız (${activeTenant.limitler.maksKullanici} kullanıcı).`,
        "error"
      );
      return;
    }
    const item: UserItem = {
      id: `u_${Date.now()}`,
      ad,
      pin,
      rol,
      aktif: true,
    };
    mutateTenant((t) => ({ ...t, users: [...t.users, item] }));
    showToast(`Kullanıcı eklendi: ${ad}`, "success");
  };

  const handleChangeUserPin = (userId: string) => {
    const target = users.find((u) => u.id === userId);
    if (!target) return;
    const nextPin = window.prompt(`${target.ad} için yeni PIN (en az 4 hane):`);
    if (!nextPin || nextPin.trim().length < 4) {
      if (nextPin !== null) showToast("PIN en az 4 karakter olmalıdır.", "error");
      return;
    }
    mutateTenant((t) => ({
      ...t,
      users: t.users.map((u) => (u.id === userId ? { ...u, pin: nextPin.trim() } : u)),
    }));
    showToast(`${target.ad} PIN güncellendi.`, "success");
  };

  const handleToggleUserActive = (userId: string) => {
    mutateTenant((t) => ({
      ...t,
      users: t.users.map((u) => (u.id === userId ? { ...u, aktif: !u.aktif } : u)),
    }));
  };

  const handleSwitchUser = (user: UserItem) => {
    if (user.id === activeUser.id) return;
    const enteredPin = window.prompt(`"${user.ad}" hesabına geçmek için PIN girin:`);
    if (enteredPin === null) return;
    if (enteredPin.trim() !== user.pin) {
      showToast("Hatalı PIN!", "error");
      return;
    }
    setActiveUserId(user.id);
    showToast(`Aktif kullanıcı: ${user.ad}`, "success");
  };

  const handleLoginSuccess = (tenant: Tenant, user: UserItem) => {
    setActiveTenantId(tenant.id);
    setActiveUserId(user.id);
    setIsLoggedIn(true);
    saveCustomerSession(tenant.id, user.id);
    setDraft(EMPTY_DRAFT);
    setStep(1);
    setActiveTab("giris");
    showToast(`Hoş geldiniz, ${user.ad} (${tenant.ad})`, "success");
  };

  const handleLogout = () => {
    clearCustomerSession();
    setIsLoggedIn(false);
    setActiveTenantId("");
    setActiveUserId("");
    setDraft(EMPTY_DRAFT);
    setStep(1);
  };

  const goPrevStep = () => setStep((s) => (s > 1 ? ((s - 1) as WizardStep) : 1));
  const goNextStep = () => setStep((s) => (s < 6 ? ((s + 1) as WizardStep) : 6));

  if (!mounted || !db) {
    return (
      <main className="min-h-dvh bg-[var(--background)] flex items-center justify-center">
        <DashboardSkeleton />
      </main>
    );
  }

  // Global Maintenance Mode Screen
  if (db.maintenanceMode) {
    return (
      <main className="min-h-dvh bg-[var(--background)] flex items-center justify-center p-4">
        <div className="bg-[var(--surface)] rounded-2xl border border-white/[0.08] shadow-lg p-6 max-w-md w-full text-center flex flex-col items-center gap-3">
          <div className="w-14 h-14 rounded-2xl bg-[#FF9F0A]/20 text-[#FF9F0A] flex items-center justify-center">
            <Wrench className="w-7 h-7" />
          </div>
          <h1 className="text-xl font-bold text-white">Sistem Bakım Modunda</h1>
          <p className="text-sm text-[var(--muted)] leading-relaxed">
            StokNet SaaS platformu şu anda yönetici tarafından bakım moduna alınmıştır. Kısa süre
            içinde yeniden erişime açılacaktır.
          </p>
          <Link
            href="/super-admin"
            className="mt-2 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--accent)] hover:bg-[#0A84FF]/85 text-white text-sm font-semibold transition-all"
          >
            <ShieldCheck className="w-4 h-4" />
            Süper Admin Paneli
          </Link>
        </div>
      </main>
    );
  }

  // Customer Login Gate (Every company has its own login & isolated DB)
  if (!isLoggedIn || !activeTenant || !settings) {
    return (
      <CustomerLoginScreen
        db={db}
        initialTenantSlug={urlTenantSlug}
        onLoginSuccess={handleLoginSuccess}
      />
    );
  }

  // Suspended Tenant Screen
  if (activeTenant.durum === "Askıda") {
    return (
      <main className="min-h-dvh bg-[var(--background)] flex items-center justify-center p-4">
        <div className="bg-[var(--surface)] rounded-2xl border border-[#FF453A]/30 shadow-lg p-6 max-w-md w-full text-center flex flex-col items-center gap-3">
          <div className="w-14 h-14 rounded-2xl bg-[#FF453A]/20 text-[#FF453A] flex items-center justify-center">
            <Lock className="w-7 h-7" />
          </div>
          <h1 className="text-xl font-bold text-white">Firma Hesabı Askıya Alındı</h1>
          <p className="text-sm text-[var(--muted)] leading-relaxed">
            <strong>{activeTenant.ad}</strong> çalışma alanı şu anda <strong>Askıda</strong>{" "}
            durumundadır. Erişimi yeniden açmak için sistem yöneticinizle iletişime geçin.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2 mt-2">
            <button
              type="button"
              onClick={handleLogout}
              className="px-4 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] hover:bg-white/[0.06] text-white/90 text-sm font-semibold cursor-pointer"
            >
              Farklı Firma ile Giriş Yap
            </button>
            <Link
              href="/super-admin"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--accent)] hover:bg-[#0A84FF]/85 text-white text-sm font-semibold"
            >
              <ShieldCheck className="w-4 h-4" />
              Süper Admin Paneli
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const currentStepLabel = STEP_META.find((m) => m.num === step)?.label || "Barkod";
  const displayRowNumber = draft.editingId ?? nextRowId;

  return (
    <div className="min-h-dvh bg-[var(--background)] text-white flex flex-col">
      {/* Hidden File Inputs */}
      <input
        ref={barcodeFileRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleBarcodeFileSelected}
      />
      <input
        ref={ocrCameraFileRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={handleOcrFileSelected}
      />
      <input
        ref={ocrGalleryFileRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleOcrFileSelected}
      />
      <input
        ref={productPhotoCamRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={handleProductPhotoSelected}
      />
      <input
        ref={productPhotoGalleryRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleProductPhotoSelected}
      />

      {/* Floating Toast */}
      {toast && (
        <div
          className={`fixed top-16 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl shadow-lg border text-xs sm:text-sm font-semibold flex items-center gap-2 max-w-[92vw] no-print ${
            toast.type === "error"
              ? "bg-[#FF453A] text-white border-[#FF453A]/40"
              : toast.type === "info"
                ? "bg-[var(--accent)] text-white border-[#0A84FF]/40"
                : "bg-[#30D158] text-[#0A0A0C] border-[#30D158]/40"
          }`}
        >
          {toast.type === "error" ? (
            <AlertCircle className="w-4 h-4 shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          )}
          <span className="truncate">{toast.text}</span>
        </div>
      )}

      {/* OCR Loading Overlay (100% Free Local Web Worker OCR with live progress) */}
      {isOcrLoading && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 no-print">
          <div className="bg-[var(--surface)] rounded-2xl p-6 shadow-2xl border border-white/[0.08] flex flex-col items-center gap-3 max-w-xs w-full text-center">
            <Loader2 className="w-9 h-9 text-[var(--accent)] animate-spin" />
            <div className="font-bold text-white text-sm">
              {ocrMessage || "Görüntü işleniyor..."}
            </div>
            <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full bg-[var(--accent)] transition-all duration-200"
                style={{ width: `${Math.max(8, ocrProgress)}%` }}
              />
            </div>
            <p className="text-[11px] text-[var(--muted)]">
              Cihaz içi ücretsiz yerel OCR (sınırsız · kotasız · sunucu beklemez)
            </p>
          </div>
        </div>
      )}

      {/* QR Modal */}
      <QrCodeModal open={qrModalOpen} url={tenantQrUrl} onClose={() => setQrModalOpen(false)} />

      {/* Label Print Modal */}
      <LabelPrintModal records={printRecords} onClose={() => setPrintRecords([])} />

      {/* Global Announcement Banner (Set by Super Admin) */}
      {db.globalAnnouncement.trim() && (
        <div className="bg-[#FF9F0A] text-[#0A0A0C] px-3 py-1.5 text-xs font-semibold text-center flex items-center justify-center gap-2 no-print">
          <Megaphone className="w-3.5 h-3.5 shrink-0" />
          <span>{db.globalAnnouncement}</span>
        </div>
      )}

      {/* =====================================================================
          TOP NAVY HEADER BAR
          ===================================================================== */}
      <header className="sticky top-0 z-30 bg-[var(--accent)] text-white shadow-sm safe-top no-print">
        <div className="max-w-xl mx-auto px-3 py-2.5 flex items-center justify-between gap-2">
          {/* Left: User + Status Pill */}
          <div className="flex items-center gap-1.5 min-w-0">
            <button
              type="button"
              onClick={() => setActiveTab("sistem")}
              className="font-bold text-sm sm:text-base tracking-tight hover:underline cursor-pointer shrink-0"
            >
              {activeUser.ad}
            </button>

            {draft.editingId !== null ? (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[var(--accent)] text-white text-xs font-bold shadow-xs truncate">
                <Pencil className="w-3 h-3 shrink-0" />
                Düzenleniyor: #{draft.editingId}
              </span>
            ) : (
              <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-white/15 text-white/95 text-xs font-medium shrink-0">
                Yeni satır
              </span>
            )}
          </div>

          {/* Center: QR + Super Admin Shortcut */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setQrModalOpen(true)}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-xl bg-white/12 hover:bg-white/20 border border-white/25 text-xs font-semibold active:scale-95 transition-all cursor-pointer"
            >
              <QrCode className="w-3.5 h-3.5" />
              QR
            </button>

            <Link
              href="/super-admin"
              title="Süper Admin Paneli"
              className="inline-flex items-center gap-1 px-2 py-1 rounded-xl bg-[#FF9F0A]/20 hover:bg-[#FF9F0A]/15 border border-[#FF9F0A]/30 text-[#FF9F0A] text-xs font-semibold active:scale-95 transition-all"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Admin</span>
            </Link>
          </div>

          {/* Right: Live Dot + Total / Today Counter */}
          <div className="flex items-center gap-1.5 text-xs text-white/90 font-medium shrink-0">
            <span className="w-2.5 h-2.5 rounded-full bg-[#30D158] shadow-[0_0_6px_rgba(52,211,153,0.9)]" />
            <span className="whitespace-nowrap">
              Toplam {records.length} · Bugün {todayCount}
            </span>
          </div>
        </div>
      </header>

      {/* Active Tenant + Session Mini Pill Bar */}
      <div className="max-w-xl w-full mx-auto px-3 pt-2 pb-1 flex items-center justify-between gap-2 no-print">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[var(--surface)]/90 border border-white/[0.08] text-white/80 text-xs font-medium shadow-2xs truncate">
          <User className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">
            {activeUser.ad} #{displayRowNumber}
            {activeTab === "giris" ? ` · ${currentStepLabel}` : ""}
          </span>
        </div>

        <div className="inline-flex items-center gap-1.5 max-w-[58%]">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[var(--surface)] border border-white/[0.08] text-white/80 text-xs font-semibold shadow-2xs truncate">
            <Building2 className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" />
            <span className="truncate">{activeTenant.ad}</span>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            title="Çıkış Yap"
            aria-label="Çıkış Yap"
            className="p-1.5 rounded-full bg-[var(--surface)] border border-white/[0.08] hover:bg-[#FF453A]/10 hover:border-[#FF453A]/30 text-[var(--muted)] hover:text-[#FF453A] shadow-2xs cursor-pointer shrink-0"
          >
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* =====================================================================
          MAIN CONTENT AREA
          ===================================================================== */}
      <main className="flex-1 max-w-xl w-full mx-auto px-3 pt-1 no-print">
        {/* TAB 1: GİRİŞ (6-Step Stock Entry Wizard) */}
        {activeTab === "giris" && (
          <div className="flex flex-col pb-40">
            {/* 6-Step Progress Bar */}
            <nav aria-label="Adımlar" className="grid grid-cols-6 gap-1 mb-3 bg-[var(--background)] pt-1">
              {STEP_META.map((s) => {
                const isActive = step === s.num;
                const isDone = step > s.num;
                return (
                  <button
                    key={s.num}
                    type="button"
                    onClick={() => setStep(s.num)}
                    className={`flex flex-col items-center pb-1.5 border-b-[3px] transition-all cursor-pointer ${
                      isActive
                        ? "border-[var(--accent)] text-[var(--accent)] font-bold"
                        : isDone
                          ? "border-[#30D158] text-[#30D158] font-semibold"
                          : "border-white/10 text-[var(--muted)] font-medium"
                    }`}
                  >
                    <span className="text-xs leading-tight">{s.num}</span>
                    <span className="text-[11px] leading-tight truncate max-w-full">
                      {s.label}
                    </span>
                  </button>
                );
              })}
            </nav>

            {/* STEP 1: BARKOD */}
            {step === 1 && (
              <div className="bg-[var(--surface)] rounded-2xl border border-white/[0.08] shadow-xs p-4 flex flex-col gap-3">
                <h1 className="text-lg font-bold text-[var(--accent)]">1. Barkod</h1>

                <LiveCameraBox
                  ref={barcodeCamRef}
                  mode="barcode"
                  active={activeTab === "giris" && step === 1}
                  onBarcodeDetected={handleBarcodeDetected}
                />

                <p className="text-xs text-[var(--muted)]">Barkodu kameraya gösterin...</p>

                <div>
                  <label className="block text-xs font-semibold text-[var(--muted)] mb-1">
                    Barkod numarası
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={draft.barkod}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          barkod: e.target.value,
                          barkodTipi: "okunan",
                        }))
                      }
                      placeholder="Okunan / elle girilen barkod"
                      className="flex-1 h-12 px-3.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-sm text-white placeholder:text-[var(--muted)] focus:outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/15"
                    />
                    <button
                      type="button"
                      onClick={() => barcodeCamRef.current?.flipCamera()}
                      aria-label="Kamerayı çevir"
                      className="w-12 h-12 rounded-xl border border-[var(--border)] bg-[var(--surface)] hover:bg-white/[0.06] flex items-center justify-center text-[var(--accent)] active:scale-95 transition-all cursor-pointer shrink-0"
                    >
                      <RefreshCw className="w-5 h-5" />
                    </button>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleBarcodePhotoCapture}
                  className="w-full h-11 rounded-xl border border-[var(--border)] bg-[var(--surface)] hover:bg-white/[0.06] text-white/90 text-sm font-semibold flex items-center justify-center gap-2 active:scale-[0.99] transition-all cursor-pointer"
                >
                  <Camera className="w-4 h-4 text-[var(--accent)]" />
                  Kamerayla Fotoğraf Çek
                </button>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => barcodeFileRef.current?.click()}
                    className="h-11 rounded-xl border border-[var(--border)] bg-[var(--surface)] hover:bg-white/[0.06] text-white/90 text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 active:scale-[0.99] transition-all cursor-pointer"
                  >
                    <ImageIcon className="w-4 h-4 text-[#30D158]" />
                    Galeriden Seç
                  </button>

                  <button
                    type="button"
                    onClick={handleGenerateSystemBarcode}
                    className="h-11 rounded-xl border border-[var(--border)] bg-[var(--surface)] hover:bg-white/[0.06] text-white/90 text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 active:scale-[0.99] transition-all cursor-pointer"
                  >
                    <Tag className="w-4 h-4 text-[#FF9F0A]" />
                    Barkod Yok → Üret
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    if (!draft.barkod.trim()) {
                      handleGenerateSystemBarcode();
                    }
                    setStep(2);
                  }}
                  className="w-full h-12 rounded-xl bg-[var(--accent)] hover:bg-[#0A84FF]/85 text-white text-sm font-bold flex items-center justify-center gap-2 active:scale-[0.99] transition-all cursor-pointer"
                >
                  <Check className="w-4 h-4 stroke-[2.5]" />
                  BARKOD olarak etiketle
                </button>
              </div>
            )}

            {/* STEP 2: MARKA & ÜRÜN ADI */}
            {step === 2 && (
              <div className="bg-[var(--surface)] rounded-2xl border border-white/[0.08] shadow-xs p-4 flex flex-col gap-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h1 className="text-lg font-bold text-[var(--accent)]">2. Marka & Ürün Adı</h1>
                    <p className="text-xs text-[var(--muted)] mt-0.5">
                      Barkod:{" "}
                      {draft.barkod ? (
                        <span className="font-mono font-semibold text-white/80">
                          {draft.barkod}
                          {draft.barkodTipi === "sistem" ? " (sistem)" : ""}
                        </span>
                      ) : (
                        "— (sistem atayacak)"
                      )}
                    </p>
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-400/20 text-emerald-300 text-[10px] font-bold shrink-0">
                    Ücretsiz · Kotasız OCR
                  </span>
                </div>

                <LiveCameraBox
                  ref={ocrCamRef}
                  mode="ocr"
                  active={activeTab === "giris" && step === 2}
                />

                <p className="text-xs text-[var(--muted)]">
                  Ürünün ismini / etiketini kadraja alıp &apos;Fotoğraf Çek&apos;e basın...
                </p>

                <button
                  type="button"
                  onClick={handleOcrLiveCapture}
                  className="w-full h-12 rounded-xl bg-[var(--accent)] hover:bg-[#0A84FF]/85 text-white text-sm font-bold flex items-center justify-center gap-2 active:scale-[0.99] transition-all cursor-pointer"
                >
                  <Camera className="w-4 h-4" />
                  Fotoğraf Çek & Yazıları Oku (OCR)
                </button>

                <button
                  type="button"
                  onClick={() => ocrCameraFileRef.current?.click()}
                  className="w-full h-11 rounded-xl border border-[var(--border)] bg-[var(--surface)] hover:bg-white/[0.06] text-white/90 text-sm font-semibold flex items-center justify-center gap-2 active:scale-[0.99] transition-all cursor-pointer"
                >
                  <Smartphone className="w-4 h-4 text-[var(--accent)]" />
                  Kamera Uygulaması (HD)
                </button>

                <button
                  type="button"
                  onClick={() => ocrGalleryFileRef.current?.click()}
                  className="w-full h-11 rounded-xl border border-[var(--border)] bg-[var(--surface)] hover:bg-white/[0.06] text-white/90 text-sm font-semibold flex items-center justify-center gap-2 active:scale-[0.99] transition-all cursor-pointer"
                >
                  <ImageIcon className="w-4 h-4 text-[#30D158]" />
                  Galeriden Seç
                </button>

                <div className="rounded-xl bg-[#1C1C1E] px-3 py-2.5 text-xs text-[var(--muted)] leading-relaxed">
                  Bilgiler doğruysa <strong>İleri</strong>, yanlışsa düzeltin veya etiketi tekrar
                  çekin.
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[var(--muted)] mb-1">Marka</label>
                  <input
                    type="text"
                    value={draft.marka}
                    onChange={(e) => setDraft((prev) => ({ ...prev, marka: e.target.value }))}
                    placeholder="Örn: Bosch, Novifan, Minisan..."
                    className="w-full h-11 px-3.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-sm text-white focus:outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/15"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[var(--muted)] mb-1">
                    Ürün adı
                  </label>
                  <textarea
                    rows={2}
                    value={draft.urunAdi}
                    onChange={(e) => setDraft((prev) => ({ ...prev, urunAdi: e.target.value }))}
                    placeholder="Örn: 400 mm monofaze aspiratör"
                    className="w-full p-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-sm text-white focus:outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/15 resize-y"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[var(--muted)] mb-1">
                    Ölçü / Ebat / Miktar
                  </label>
                  <input
                    type="text"
                    value={draft.olcu}
                    onChange={(e) => setDraft((prev) => ({ ...prev, olcu: e.target.value }))}
                    placeholder="ör. 8x120 mm, 500 ml"
                    className="w-full h-11 px-3.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-sm text-white placeholder:text-[var(--muted)] focus:outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/15"
                  />
                </div>

                {draft.fotograf && (
                  <div className="relative w-24 h-24 rounded-xl overflow-hidden border border-[var(--border)]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={draft.fotograf}
                      alt="Ürün fotoğrafı"
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => setDraft((prev) => ({ ...prev, fotograf: "" }))}
                      aria-label="Fotoğrafı kaldır"
                      className="absolute top-1 right-1 w-6 h-6 rounded-full bg-black/75 text-white flex items-center justify-center"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => productPhotoCamRef.current?.click()}
                  className="w-full h-11 rounded-xl border border-[var(--border)] bg-[var(--surface)] hover:bg-white/[0.06] text-white/90 text-sm font-semibold flex items-center justify-center gap-2 active:scale-[0.99] transition-all cursor-pointer"
                >
                  <Camera className="w-4 h-4 text-[var(--muted)]" />
                  Ürün Fotoğrafı Çek
                </button>

                <button
                  type="button"
                  onClick={() => productPhotoGalleryRef.current?.click()}
                  className="w-full h-11 rounded-xl border border-[var(--border)] bg-[var(--surface)] hover:bg-white/[0.06] text-white/90 text-sm font-semibold flex items-center justify-center gap-2 active:scale-[0.99] transition-all cursor-pointer"
                >
                  <ImageIcon className="w-4 h-4 text-[#30D158]" />
                  Fotoğrafı Galeriden Seç
                </button>
              </div>
            )}

            {/* STEP 3: STOK ADEDİ */}
            {step === 3 && (
              <div className="bg-[var(--surface)] rounded-2xl border border-white/[0.08] shadow-xs p-4 flex flex-col gap-4">
                <div>
                  <h1 className="text-lg font-bold text-[var(--accent)]">3. Stok Adedi</h1>
                  {(draft.marka || draft.urunAdi) && (
                    <p className="text-xs text-[var(--muted)] mt-0.5">
                      {draft.marka} {draft.urunAdi}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() =>
                      setDraft((prev) => ({ ...prev, stok: Math.max(0, prev.stok - 1) }))
                    }
                    aria-label="Azalt"
                    className="w-16 h-16 rounded-2xl border border-[var(--border)] bg-[var(--surface)] hover:bg-white/[0.06] flex items-center justify-center text-white/90 active:scale-95 transition-all cursor-pointer shrink-0"
                  >
                    <Minus className="w-6 h-6" />
                  </button>

                  <input
                    type="number"
                    inputMode="numeric"
                    value={draft.stok}
                    onChange={(e) => {
                      const val = parseInt(e.target.value, 10);
                      setDraft((prev) => ({
                        ...prev,
                        stok: isNaN(val) ? 0 : Math.max(0, val),
                      }));
                    }}
                    className="flex-1 min-w-0 h-16 rounded-2xl border-2 border-[var(--accent)] bg-[var(--surface)] text-center text-3xl font-bold text-white focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/20"
                  />

                  <button
                    type="button"
                    onClick={() => setDraft((prev) => ({ ...prev, stok: prev.stok + 1 }))}
                    aria-label="Artır"
                    className="w-16 h-16 rounded-2xl border border-[var(--border)] bg-[var(--surface)] hover:bg-white/[0.06] flex items-center justify-center text-white/90 active:scale-95 transition-all cursor-pointer shrink-0"
                  >
                    <Plus className="w-6 h-6" />
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {[5, 10, 20, 50, 100].map((inc) => (
                    <button
                      key={inc}
                      type="button"
                      onClick={() => setDraft((prev) => ({ ...prev, stok: prev.stok + inc }))}
                      className="h-9 px-3.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] hover:bg-white/[0.06] text-white/90 text-xs font-semibold active:scale-95 transition-all cursor-pointer"
                    >
                      +{inc}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setDraft((prev) => ({ ...prev, stok: 0 }))}
                    className="h-9 px-3.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] hover:bg-white/[0.06] text-white/90 text-xs font-semibold active:scale-95 transition-all cursor-pointer"
                  >
                    Sıfırla
                  </button>
                </div>
              </div>
            )}

            {/* STEP 4: KATEGORİ & ÜRÜN GRUBU */}
            {step === 4 && (
              <div className="bg-[var(--surface)] rounded-2xl border border-white/[0.08] shadow-xs p-4 flex flex-col gap-4">
                <h1 className="text-lg font-bold text-[var(--accent)]">4. Kategori & Ürün Grubu</h1>

                <div className="flex flex-col gap-2">
                  <label className="text-xs font-semibold text-[var(--muted)]">Kategori</label>
                  <div className="flex flex-wrap gap-2">
                    {categories.map((cat) => {
                      const selected = draft.kategori === cat.ad;
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() =>
                            setDraft((prev) => ({
                              ...prev,
                              kategori: selected ? "" : cat.ad,
                              urunGrubu: "",
                            }))
                          }
                          className={`px-4 py-2 rounded-full border text-sm font-medium transition-all active:scale-95 cursor-pointer ${
                            selected
                              ? "bg-[var(--accent)] border-[var(--accent)] text-white shadow-xs"
                              : "bg-[var(--surface)] border-[var(--border)] text-white/90 hover:bg-white/[0.06]"
                          }`}
                        >
                          {cat.ad}
                        </button>
                      );
                    })}

                    <button
                      type="button"
                      onClick={handleAddCategory}
                      className="px-4 py-2 rounded-full border border-dashed border-white/20 bg-[var(--surface)] hover:bg-white/[0.06] text-[var(--accent)] text-sm font-medium inline-flex items-center gap-1 active:scale-95 transition-all cursor-pointer"
                    >
                      <Plus className="w-4 h-4" /> Yeni kategori
                    </button>
                  </div>
                </div>

                <div className="flex flex-col gap-2 pt-1">
                  <label className="text-xs font-semibold text-[var(--muted)]">Ürün grubu</label>
                  {!selectedCategoryObj ? (
                    <p className="text-sm text-[var(--muted)]">Önce kategori seçin</p>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {selectedCategoryObj.gruplar.map((grp) => {
                        const selected = draft.urunGrubu === grp;
                        return (
                          <button
                            key={grp}
                            type="button"
                            onClick={() =>
                              setDraft((prev) => ({
                                ...prev,
                                urunGrubu: selected ? "" : grp,
                              }))
                            }
                            className={`px-3.5 py-1.5 rounded-full border text-sm font-medium transition-all active:scale-95 cursor-pointer ${
                              selected
                                ? "bg-[var(--accent)] border-[var(--accent)] text-white"
                                : "bg-[var(--surface)] border-[var(--border)] text-white/90 hover:bg-white/[0.06]"
                            }`}
                          >
                            {grp}
                          </button>
                        );
                      })}
                      <button
                        type="button"
                        onClick={() => handleAddGroupToCategory(selectedCategoryObj.id)}
                        className="px-3.5 py-1.5 rounded-full border border-dashed border-white/20 bg-[var(--surface)] hover:bg-white/[0.06] text-[var(--accent)] text-sm font-medium inline-flex items-center gap-1 active:scale-95 transition-all cursor-pointer"
                      >
                        <Plus className="w-4 h-4" /> Yeni grup
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* STEP 5: FİYATLAR */}
            {step === 5 && (
              <div className="bg-[var(--surface)] rounded-2xl border border-white/[0.08] shadow-xs p-4 flex flex-col gap-3.5">
                <h1 className="text-lg font-bold text-[var(--accent)]">5. Fiyatlar</h1>

                <div>
                  <label className="block text-xs font-semibold text-[var(--muted)] mb-1">
                    Alış fiyatı (₺)
                  </label>
                  <input
                    type="text"
                    inputMode="decimal"
                    value={draft.alisFiyati}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, alisFiyati: e.target.value }))
                    }
                    placeholder="0,00"
                    className="w-full h-12 px-3.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-base text-white placeholder:text-[var(--muted)] focus:outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/15"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[var(--muted)] mb-1">
                    Satış fiyatı (₺)
                  </label>
                  <input
                    type="text"
                    inputMode="decimal"
                    value={draft.satisFiyati}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, satisFiyati: e.target.value }))
                    }
                    placeholder="0,00"
                    className="w-full h-12 px-3.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-base text-white placeholder:text-[var(--muted)] focus:outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/15"
                  />
                </div>

                {(() => {
                  const buy = parsePrice(draft.alisFiyati);
                  const sell = parsePrice(draft.satisFiyati);
                  if (buy !== null && sell !== null && buy > 0) {
                    const profit = sell - buy;
                    const pct = Math.round((profit / buy) * 100);
                    return (
                      <div className="rounded-xl bg-[#1C1C1E] px-3 py-2 text-xs text-white/80 flex items-center justify-between">
                        <span>Tahmini Kâr:</span>
                        <strong className={profit >= 0 ? "text-[#30D158]" : "text-[#FF453A]"}>
                          {formatPrice(profit)} (%{pct})
                        </strong>
                      </div>
                    );
                  }
                  return <div className="h-3 rounded-full bg-white/[0.08]" />;
                })()}
              </div>
            )}

            {/* STEP 6: SON KONTROL */}
            {step === 6 && (
              <div className="bg-[var(--surface)] rounded-2xl border border-white/[0.08] shadow-xs p-4 flex flex-col gap-3">
                <h1 className="text-lg font-bold text-[var(--accent)]">6. Son Kontrol</h1>

                {draft.editingId !== null && (
                  <div className="rounded-xl bg-[#FF9F0A]/10 border border-[#FF9F0A]/30 px-3.5 py-2.5 flex items-center justify-between gap-2 text-sm text-[#FF9F0A]">
                    <span>Satır #{draft.editingId} düzenleniyor.</span>
                    <button
                      type="button"
                      onClick={handleCancelEdit}
                      className="px-3 py-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] hover:bg-white/[0.06] text-white/90 text-xs font-semibold cursor-pointer"
                    >
                      Vazgeç
                    </button>
                  </div>
                )}

                <p className="text-xs text-[var(--muted)]">Düzeltmek için satıra dokunun.</p>

                <div className="divide-y divide-white/[0.06]">
                  {[
                    {
                      label: "Barkod",
                      value: draft.barkod
                        ? `${draft.barkod}${draft.barkodTipi === "sistem" ? " (sistem)" : ""}`
                        : "Kaydedince sistem atayacak",
                      isEmpty: !draft.barkod,
                      targetStep: 1 as WizardStep,
                    },
                    {
                      label: "Marka",
                      value: draft.marka || "boş",
                      isEmpty: !draft.marka,
                      targetStep: 2 as WizardStep,
                    },
                    {
                      label: "Ürün adı",
                      value: draft.urunAdi || "boş",
                      isEmpty: !draft.urunAdi,
                      targetStep: 2 as WizardStep,
                    },
                    {
                      label: "Ölçü",
                      value: draft.olcu || "boş",
                      isEmpty: !draft.olcu,
                      targetStep: 2 as WizardStep,
                    },
                    {
                      label: "Stok",
                      value: String(draft.stok),
                      isEmpty: false,
                      targetStep: 3 as WizardStep,
                    },
                    {
                      label: "Kategori",
                      value: draft.kategori || "boş",
                      isEmpty: !draft.kategori,
                      targetStep: 4 as WizardStep,
                    },
                    {
                      label: "Ürün grubu",
                      value: draft.urunGrubu || "boş",
                      isEmpty: !draft.urunGrubu,
                      targetStep: 4 as WizardStep,
                    },
                    {
                      label: "Alış fiyatı",
                      value:
                        parsePrice(draft.alisFiyati) !== null
                          ? formatPrice(parsePrice(draft.alisFiyati))
                          : "boş",
                      isEmpty: parsePrice(draft.alisFiyati) === null,
                      targetStep: 5 as WizardStep,
                    },
                    {
                      label: "Satış fiyatı",
                      value:
                        parsePrice(draft.satisFiyati) !== null
                          ? formatPrice(parsePrice(draft.satisFiyati))
                          : "boş",
                      isEmpty: parsePrice(draft.satisFiyati) === null,
                      targetStep: 5 as WizardStep,
                    },
                    {
                      label: "Fotoğraf",
                      value: draft.fotograf ? "Eklendi ✓" : "boş",
                      isEmpty: !draft.fotograf,
                      targetStep: 2 as WizardStep,
                    },
                  ].map((row) => (
                    <button
                      key={row.label}
                      type="button"
                      onClick={() => setStep(row.targetStep)}
                      className="w-full py-2.5 flex items-center justify-between gap-3 text-left hover:bg-white/[0.06] rounded-lg px-1 transition-colors cursor-pointer"
                    >
                      <span className="text-xs font-medium text-[var(--muted)] w-24 shrink-0">
                        {row.label}
                      </span>
                      <span
                        className={`flex-1 text-sm leading-snug ${
                          row.isEmpty ? "italic text-[var(--muted)]" : "text-white font-medium"
                        }`}
                      >
                        {row.value}
                      </span>
                      <Pencil className="w-4 h-4 text-[#FF9F0A] shrink-0" />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: KAYITLAR */}
        {activeTab === "kayitlar" && (
          <RecordsTab
            records={records}
            onExportExcel={handleExportExcel}
            onImportExcel={handleImportExcel}
            onPrintLabels={handlePrintLabels}
            onEditRecord={handleEditRecord}
            onDeleteRecord={handleDeleteRecord}
          />
        )}

        {/* TAB 3: SİSTEM */}
        {activeTab === "sistem" && (
          <SystemTab
            tenantName={activeTenant.ad}
            tenantSlug={activeTenant.slug}
            tenantDbKey={getTenantDbKey(activeTenant.id)}
            appUrl={tenantQrUrl}
            totalCount={records.length}
            todayCount={todayCount}
            hasDraft={hasDraft}
            settings={settings}
            sheetsConfig={sheetsConfig}
            users={users}
            activeUser={activeUser}
            categories={categories}
            auditLogs={auditLogs}
            isSyncingSheets={isSyncingSheets}
            onExportExcel={() => handleExportExcel()}
            onImportExcel={handleImportExcel}
            onLogout={handleLogout}
            onSaveAndSyncSettings={handleSaveAndSyncSettings}
            onAddUser={handleAddUser}
            onChangeUserPin={handleChangeUserPin}
            onToggleUserActive={handleToggleUserActive}
            onSwitchUser={handleSwitchUser}
            onAddCategory={handleAddCategory}
            onRenameCategory={handleRenameCategory}
            onAddGroup={handleAddGroupToCategory}
            onRenameGroup={handleRenameGroup}
          />
        )}
      </main>

      {/* FIXED WIZARD ACTION BAR */}
      {activeTab === "giris" && (
        <div className="fixed bottom-[62px] left-0 right-0 z-20 bg-[var(--background)]/90 backdrop-blur-sm border-t border-white/[0.08] px-3 py-2.5 no-print">
          <div className="max-w-xl mx-auto flex items-center gap-2">
            <button
              type="button"
              onClick={goPrevStep}
              disabled={step === 1}
              className="h-12 px-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] hover:bg-white/[0.06] text-white/90 text-sm font-bold inline-flex items-center justify-center gap-1 active:scale-95 transition-all cursor-pointer disabled:opacity-40"
            >
              <ChevronLeft className="w-4 h-4" />
              Geri
            </button>

            {step < 6 ? (
              <>
                <button
                  type="button"
                  onClick={goNextStep}
                  className="h-12 px-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] hover:bg-white/[0.06] text-white/90 text-sm font-bold inline-flex items-center justify-center gap-1 active:scale-95 transition-all cursor-pointer"
                >
                  Geç
                  <FastForward className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={goNextStep}
                  className="flex-1 h-12 rounded-xl bg-[var(--accent)] hover:bg-[#0A84FF]/85 text-white text-sm font-bold inline-flex items-center justify-center gap-1.5 active:scale-[0.99] transition-all cursor-pointer shadow-xs"
                >
                  İleri
                  <ChevronRight className="w-4 h-4" />
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={handleSaveRecord}
                disabled={isSavingRecord}
                className="flex-1 h-12 rounded-xl bg-[var(--accent)] hover:bg-[#0A84FF]/85 text-white text-sm font-bold inline-flex items-center justify-center gap-2 active:scale-[0.99] transition-all cursor-pointer shadow-xs disabled:opacity-60"
              >
                {isSavingRecord ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Check className="w-5 h-5 stroke-[2.5]" />
                )}
                KAYDET
              </button>
            )}
          </div>
        </div>
      )}

      {/* BOTTOM FIXED 3-TAB NAVIGATION BAR */}
      <footer className="fixed bottom-0 left-0 right-0 z-30 bg-[var(--surface)] border-t border-white/[0.08] safe-bottom no-print">
        <div className="max-w-xl mx-auto grid grid-cols-3 h-[62px]">
          <button
            type="button"
            onClick={() => setActiveTab("giris")}
            className={`flex flex-col items-center justify-center gap-0.5 text-xs font-semibold transition-colors cursor-pointer ${
              activeTab === "giris"
                ? "bg-[var(--accent)]/15 text-[var(--accent)]"
                : "text-[var(--muted)] hover:bg-white/[0.06]"
            }`}
          >
            <Camera className="w-5 h-5" />
            <span>Giriş</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("kayitlar")}
            className={`flex flex-col items-center justify-center gap-0.5 text-xs font-semibold transition-colors cursor-pointer ${
              activeTab === "kayitlar"
                ? "bg-[var(--accent)]/15 text-[var(--accent)]"
                : "text-[var(--muted)] hover:bg-white/[0.06]"
            }`}
          >
            <ClipboardList className="w-5 h-5" />
            <span>Kayıtlar</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("sistem")}
            className={`flex flex-col items-center justify-center gap-0.5 text-xs font-semibold transition-colors cursor-pointer ${
              activeTab === "sistem"
                ? "bg-[var(--accent)]/15 text-[var(--accent)]"
                : "text-[var(--muted)] hover:bg-white/[0.06]"
            }`}
          >
            <Settings className="w-5 h-5" />
            <span>Sistem</span>
          </button>
        </div>
      </footer>
    </div>
  );
}
