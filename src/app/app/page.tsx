"use client";

import React, { useState, useEffect, useRef, useMemo, useCallback, useSyncExternalStore } from "react";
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
  Sparkles,
  UserPlus,
  MapPin,
  Mic,
  ScanBarcode,
  HelpCircle,
  Crown,
} from "lucide-react";

import {
  DEFAULT_STORAGE_ZONES,
  DEFAULT_USERS,
  EMPTY_DRAFT,
  formatLocationLabel,
  type AuditLogItem,
  type CategoryItem,
  type ProductLocation,
  type ProductRecord,
  type StockMovement,
  type StorageZone,
  type SystemSettings,
  type UserItem,
  type UserRole,
  type WizardDraft,
} from "@/types/inventory";
import type { SaasDatabase, Tenant } from "@/types/saas";
import {
  SAAS_DB_KEY,
  clearCustomerSession,
  createDemoTenant,
  getTenantDbKey,
  isSubscriptionExpired,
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
  generateUniqueEAN13,
  getTodayPrefix,
  importFromExcel,
  parsePrice,
  type ExcelExportResult,
} from "@/lib/barcode-utils";
import { scanBarcodeLocally, scanLabelLocally } from "@/lib/local-ocr";
import { parseLabelTextWithAi, processImage, readBarcodeFromImage } from "@/actions/process-image";
import { useAppPreferences } from "@/lib/theme-lang";
import {
  checkSheetsConfig,
  saveRecordToSheets,
  syncAllToSheets,
  type SheetsConfigStatus,
} from "@/actions/save-to-sheets";
import { LiveCameraBox, type LiveCameraHandle } from "@/components/LiveCameraBox";
import { RecordsTab } from "@/components/RecordsTab";
import { SystemTab } from "@/components/SystemTab";
import { WarehouseMapTab } from "@/components/WarehouseMapTab";
import { QrCodeModal } from "@/components/QrCodeModal";
import { LabelPrintModal } from "@/components/LabelPrintModal";
import { StockAutoCountModal } from "@/components/StockAutoCountModal";
import { CustomerLoginScreen } from "@/components/CustomerLoginScreen";
import { ExcelExportModal } from "@/components/ExcelExportModal";
import { QuickGuideModal } from "@/components/QuickGuideModal";
import { UpgradeAccountModal } from "@/components/UpgradeAccountModal";

type ActiveTab = "giris" | "harita" | "kayitlar" | "sistem";
type WizardStep = 1 | 2 | 3 | 4 | 5 | 6;

const STEP_KEYS: Array<{ num: WizardStep; key: "step1Short" | "step2Short" | "step3Short" | "step4Short" | "step5Short" | "step6Short" }> = [
  { num: 1, key: "step1Short" },
  { num: 2, key: "step2Short" },
  { num: 3, key: "step3Short" },
  { num: 4, key: "step4Short" },
  { num: 5, key: "step5Short" },
  { num: 6, key: "step6Short" },
];

const emptySubscribe = () => () => {};

function initClientAppState() {
  if (typeof window === "undefined") {
    return {
      db: null as SaasDatabase | null,
      activeTenantId: "",
      activeUserId: "",
      isLoggedIn: false,
      isDemoMode: false,
      isMobileApp: false,
      demoTenant: null as Tenant | null,
      urlTenantSlug: "",
      appOrigin: "http://localhost:3000",
    };
  }
  const loaded = loadSaasDb();
  const appOrigin = window.location.origin;
  const params = new URLSearchParams(window.location.search);
  const slugParam = params.get("tenant") || "";

  let isMobileApp =
    params.get("mobile") === "1" ||
    Boolean((window as unknown as { Capacitor?: unknown }).Capacitor);
  try {
    if (isMobileApp) {
      window.localStorage.setItem("stoknet_is_mobile_app", "1");
    } else if (window.localStorage.getItem("stoknet_is_mobile_app") === "1") {
      isMobileApp = true;
    }
  } catch {}

  const isDemoMode = !isMobileApp && params.get("demo") === "1";

  if (isDemoMode) {
    const demo = createDemoTenant();
    return {
      db: loaded,
      activeTenantId: demo.id,
      activeUserId: demo.users[0].id,
      isLoggedIn: true,
      isDemoMode: true,
      isMobileApp: false,
      demoTenant: demo,
      urlTenantSlug: "",
      appOrigin,
    };
  }

  let activeTenantId = "";
  let activeUserId = "";
  let isLoggedIn = false;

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
      activeTenantId = matchedTenant.id;
      activeUserId = matchedUser.id;
      isLoggedIn = true;
    }
  }

  return {
    db: loaded,
    activeTenantId,
    activeUserId,
    isLoggedIn,
    isDemoMode: false,
    isMobileApp,
    demoTenant: null as Tenant | null,
    urlTenantSlug: slugParam,
    appOrigin,
  };
}

export default function StokNetApp() {
  const { t } = useAppPreferences();
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);
  const [activeTab, setActiveTab] = useState<ActiveTab>("giris");
  const [step, setStep] = useState<WizardStep>(1);

  // Multi-Tenant SaaS Database & Auth Session state (initialized synchronously on client)
  const [initialClient] = useState(initClientAppState);
  const [db, setDb] = useState<SaasDatabase | null>(initialClient.db);
  const [activeTenantId, setActiveTenantId] = useState<string>(initialClient.activeTenantId);
  const [activeUserId, setActiveUserId] = useState<string>(initialClient.activeUserId);
  const [isLoggedIn, setIsLoggedIn] = useState(initialClient.isLoggedIn);
  const [isDemoMode, setIsDemoMode] = useState(initialClient.isDemoMode);
  const [demoTenant, setDemoTenant] = useState<Tenant | null>(initialClient.demoTenant);
  const [demoPromptReason, setDemoPromptReason] = useState<string | null>(null);
  const [urlTenantSlug] = useState(initialClient.urlTenantSlug);

  // Wizard draft
  const [draft, setDraft] = useState<WizardDraft>(EMPTY_DRAFT);

  // UI & async states
  const [isOcrLoading, setIsOcrLoading] = useState(false);
  const [ocrMessage, setOcrMessage] = useState<string | null>(null);
  const [lastExcelExport, setLastExcelExport] = useState<ExcelExportResult | null>(null);
  const [excelModalOpen, setExcelModalOpen] = useState(false);
  const [excelModalReviewInitial, setExcelModalReviewInitial] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const [editConfirmOpen, setEditConfirmOpen] = useState(false);
  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const [ocrProgress, setOcrProgress] = useState<number>(0);
  const [ocrPreviewImage, setOcrPreviewImage] = useState<string | null>(null);
  const [isSavingRecord, setIsSavingRecord] = useState(false);
  const [isSyncingSheets, setIsSyncingSheets] = useState(false);
  const [sheetsConfig, setSheetsConfig] = useState<SheetsConfigStatus | null>(null);
  const [toast, setToast] = useState<{ text: string; type: "success" | "error" | "info" } | null>(
    null
  );
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [printRecords, setPrintRecords] = useState<ProductRecord[]>([]);
  const [highlightProductId, setHighlightProductId] = useState<number | null>(null);
  const [autoCountModal, setAutoCountModal] = useState<{ open: boolean; tab: "visual" | "rapid" }>({
    open: false,
    tab: "visual",
  });
  const [detectedPackSize, setDetectedPackSize] = useState<number | null>(null);
  const [isVoiceListening, setIsVoiceListening] = useState(false);
  const appOrigin = initialClient.appOrigin;
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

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
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      setToast({ text, type });
      toastTimerRef.current = setTimeout(() => {
        setToast(null);
        toastTimerRef.current = null;
      }, 3400);
    },
    []
  );

  // External subscriptions: Google Sheets status check & cross-tab storage sync
  useEffect(() => {
    checkSheetsConfig()
      .then((cfg) => setSheetsConfig(cfg))
      .catch(() => {});

    const onStorage = (e: StorageEvent) => {
      if (e.key === SAAS_DB_KEY || (e.key && e.key.startsWith("stoknet_tenant_db_"))) {
        setDb(loadSaasDb());
      }
    };
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener("storage", onStorage);
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const activeTenant: Tenant | null = useMemo(() => {
    if (isDemoMode && demoTenant) return demoTenant;
    if (!db || db.tenants.length === 0) return null;
    return db.tenants.find((t) => t.id === activeTenantId) || db.tenants[0];
  }, [isDemoMode, demoTenant, db, activeTenantId]);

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
      if (isDemoMode) {
        setDemoTenant((prev) => (prev ? updater(prev) : prev));
        return;
      }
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
    [isDemoMode, activeTenant, activeUser.ad]
  );

  const requireRegisteredAccount = useCallback(
    (reason: string): boolean => {
      if (!isDemoMode) return false;
      setDemoPromptReason(reason);
      return true;
    },
    [isDemoMode]
  );

  const records = useMemo(() => activeTenant?.records || [], [activeTenant]);
  const categories = useMemo(() => activeTenant?.categories || [], [activeTenant]);
  const storageZones = useMemo(
    () =>
      activeTenant?.storageZones && activeTenant.storageZones.length > 0
        ? activeTenant.storageZones
        : DEFAULT_STORAGE_ZONES,
    [activeTenant]
  );
  const movements = useMemo(() => activeTenant?.movements || [], [activeTenant]);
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
    ? `${appOrigin}/app?tenant=${encodeURIComponent(activeTenant.slug)}`
    : `${appOrigin}/app`;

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

  const readFileAsDataUrl = (file: File): Promise<string> =>
    new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = () => reject(new Error("Dosya okunamadı"));
      reader.readAsDataURL(file);
    });

  const readAndCompressFile = async (file: File): Promise<string> => {
    const raw = await readFileAsDataUrl(file);
    return compressImage(raw, 640, 480, 0.55);
  };

  // Track Vision AI vs local OCR usage against tenant quota
  const hasAiOcrQuota = Boolean(
    activeTenant && activeTenant.aylikOcrKullanim < activeTenant.limitler.ocrHakkiAylik
  );

  const logOcrUsage = (detail: string, countAgainstQuota: boolean) => {
    mutateTenant(
      (t) => ({
        ...t,
        aylikOcrKullanim: countAgainstQuota ? t.aylikOcrKullanim + 1 : t.aylikOcrKullanim,
      }),
      { islem: countAgainstQuota ? "ai_ocr" : "yerel_ocr", detay: detail }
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
    const existingBarcodes = records.map((r) => r.barkod);
    const generated = generateUniqueEAN13(settings?.barkodOneki || "290", seq + 300, existingBarcodes);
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
    setOcrPreviewImage(rawOrCompressed);
    setOcrProgress(20);
    setOcrMessage(t("ocrPreparing"));
    try {
      const compressed = await compressImage(rawOrCompressed, 800, 600, 0.72);
      setOcrProgress(55);
      setOcrMessage(t("ocrAnalyzing"));

      let code = "";
      let usedAi = false;
      // 1. Try fast Vision AI first if monthly AI OCR quota allows
      if (hasAiOcrQuota) {
        try {
          const aiRes = await Promise.race([
            readBarcodeFromImage(compressed),
            new Promise<{ success: boolean; barkod: string }>((resolve) =>
              setTimeout(() => resolve({ success: false, barkod: "" }), 10000)
            ),
          ]);
          if (aiRes.success && aiRes.barkod) {
            code = aiRes.barkod;
            usedAi = true;
          }
        } catch {
          // Fall through to local barcode reader
        }
      }

      // 2. Local fallback (native BarcodeDetector / Tesseract - 100% free)
      if (!code) {
        setOcrProgress(75);
        setOcrMessage(t("ocrFallback"));
        code = await scanBarcodeLocally(compressed, (pct, msg) => {
          setOcrProgress(Math.max(75, pct));
          setOcrMessage(msg);
        });
      }

      if (code) {
        logOcrUsage(`Barkod OCR: ${code}`, usedAi);
        const matched = applyBarcodeMatchFromDb(code);
        if (!matched) {
          setDraft((prev) => ({ ...prev, barkod: code, barkodTipi: "okunan" }));
        }
        showToast(
          matched
            ? `${t("barcodeLabel")}: ${code} ✓`
            : `${t("barcodeLabel")}: ${code}`,
          "success"
        );
      } else {
        showToast(t("ocrNotReadable"), "error");
      }
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : t("ocrNotReadable"), "error");
    } finally {
      setIsOcrLoading(false);
      setOcrMessage(null);
      setOcrProgress(0);
      setOcrPreviewImage(null);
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

  // STEP 2: High-Resolution Vision AI First (reads both close-up & distant small labels in ~1s)
  // -> Safe isolated local Tesseract OCR fallback if AI is offline / quota reached
  const runProductLabelOcr = async (imageDataUrl: string) => {
    setIsOcrLoading(true);
    setOcrPreviewImage(imageDataUrl);
    setOcrProgress(15);
    setOcrMessage(t("ocrPreparing"));

    try {
      // High-res 1440x1080 @ 0.85 preserves distant & small label text crisply (single compression!)
      const [ocrImg, thumb] = await Promise.all([
        compressImage(imageDataUrl, 1440, 1080, 0.85),
        compressImage(imageDataUrl, 480, 360, 0.5),
      ]);

      let marka = "";
      let urunAdi = "";
      let olcu = "";
      let barkod = "";
      let koliAdedi: number | null = null;
      let usedSource: "ai" | "local" | "none" = "none";

      // Stage 1: Fast Vision AI (reads distant, angled, glossy 3D boxes accurately in ~1s)
      if (hasAiOcrQuota) {
        try {
          setOcrProgress(45);
          setOcrMessage(t("ocrAnalyzing"));
          const aiRes = await Promise.race([
            processImage(ocrImg),
            new Promise<{
              success: false;
              marka: string;
              urunAdi: string;
              olcu: string;
              barkod: string;
              koliAdedi?: number | null;
              error?: string;
            }>((resolve) =>
              setTimeout(
                () =>
                  resolve({
                    success: false,
                    marka: "",
                    urunAdi: "",
                    olcu: "",
                    barkod: "",
                    error: "timeout",
                  }),
                16000
              )
            ),
          ]);

          if (aiRes.success && (aiRes.marka || aiRes.urunAdi || aiRes.olcu || aiRes.barkod)) {
            marka = aiRes.marka;
            urunAdi = aiRes.urunAdi;
            olcu = aiRes.olcu;
            barkod = aiRes.barkod;
            koliAdedi = aiRes.koliAdedi ?? null;
            usedSource = "ai";
          } else if (aiRes.error) {
            console.warn("[StokNet Vision OCR fallback]:", aiRes.error);
          }
        } catch (aiErr) {
          console.warn("[StokNet Vision OCR exception]:", aiErr);
        }
      }

      // Stage 2: Safe isolated Local Tesseract OCR fallback (only if Vision AI returned nothing)
      if (usedSource === "none") {
        try {
          setOcrProgress(72);
          setOcrMessage(t("ocrFallback"));
          const localRes = await scanLabelLocally(ocrImg, records, (pct) => {
            setOcrProgress(Math.max(72, Math.min(96, Math.round(72 + pct * 0.24))));
          });

          if (localRes.marka || localRes.urunAdi || localRes.olcu || localRes.barkod) {
            marka = localRes.marka;
            urunAdi = localRes.urunAdi;
            olcu = localRes.olcu;
            barkod = localRes.barkod;
            usedSource = "local";
          } else if (localRes.rawText && localRes.rawText.length >= 6 && hasAiOcrQuota) {
            const txtRes = await parseLabelTextWithAi(localRes.rawText).catch(() => null);
            if (txtRes?.success && (txtRes.marka || txtRes.urunAdi || txtRes.olcu || txtRes.barkod)) {
              marka = txtRes.marka;
              urunAdi = txtRes.urunAdi;
              olcu = txtRes.olcu;
              barkod = txtRes.barkod;
              usedSource = "ai";
            }
          }
        } catch (localErr) {
          console.warn("[StokNet Local OCR exception]:", localErr);
        }
      }

      if (koliAdedi && koliAdedi > 1) {
        setDetectedPackSize(koliAdedi);
      }

      setOcrProgress(100);
      logOcrUsage(
        `${usedSource === "ai" ? "Vision AI" : "Tesseract OCR"}: ${marka} ${urunAdi}`.trim() || "Tarama",
        usedSource === "ai"
      );

      // Check if detected barcode matches an existing product in this company's DB
      const matchedExisting = barkod ? records.find((r) => r.barkod === barkod) : undefined;

      // Populate newly recognized fields; preserve existing values for fields not found in photo
      setDraft((prev) => ({
        ...prev,
        marka:
          marka ||
          prev.marka.trim() ||
          (matchedExisting && matchedExisting.marka !== "Markasız" ? matchedExisting.marka : ""),
        urunAdi: urunAdi || prev.urunAdi.trim() || matchedExisting?.urunAdi || "",
        olcu: olcu || prev.olcu.trim() || matchedExisting?.olcu || "",
        barkod: prev.barkod.trim() || barkod || "",
        barkodTipi: prev.barkod.trim()
          ? prev.barkodTipi
          : barkod
            ? "okunan"
            : prev.barkodTipi,
        kategori: prev.kategori.trim() || matchedExisting?.kategori || "",
        urunGrubu: prev.urunGrubu.trim() || matchedExisting?.urunGrubu || "",
        fotograf: thumb || prev.fotograf,
      }));

      if (usedSource === "ai") {
        showToast(t("ocrDoneAi"), "success");
      } else if (usedSource === "local") {
        showToast(t("ocrDoneLocal"), "success");
      } else {
        showToast(t("ocrNotReadable"), "info");
      }
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : t("ocrNotReadable"), "error");
    } finally {
      setIsOcrLoading(false);
      setOcrMessage(null);
      setOcrProgress(0);
      setOcrPreviewImage(null);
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
      // Pass raw full-resolution data URL directly so runProductLabelOcr compresses once at 1440x1080
      const raw = await readFileAsDataUrl(file);
      await runProductLabelOcr(raw);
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

  // STEP 4: Category, Group & Spatial Location helpers
  const selectedCategoryObj = useMemo(
    () => categories.find((c) => c.ad === draft.kategori) || null,
    [categories, draft.kategori]
  );

  const selectedZoneObj = useMemo(
    () => storageZones.find((z) => z.id === draft.konumZoneId) || null,
    [storageZones, draft.konumZoneId]
  );

  const draftLocation: ProductLocation | undefined = useMemo(() => {
    if (!selectedZoneObj) return undefined;
    return {
      zoneId: selectedZoneObj.id,
      zoneKod: selectedZoneObj.kod,
      zoneAd: selectedZoneObj.ad,
      rafNo: Math.max(1, Math.min(selectedZoneObj.rafSayisi, draft.konumRafNo || 1)),
      bolmeNo: Math.max(1, Math.min(selectedZoneObj.bolmeSayisi, draft.konumBolmeNo || 1)),
    };
  }, [selectedZoneObj, draft.konumRafNo, draft.konumBolmeNo]);

  // Warehouse Map Zone CRUD & Live Stock Control
  const handleAddZone = (zone: StorageZone) => {
    if (requireRegisteredAccount("Yeni depo / reyon alanı eklemek için ücretsiz hesabınızı oluşturun.")) {
      return;
    }
    mutateTenant(
      (t) => ({
        ...t,
        storageZones: [...(t.storageZones || []), zone],
        auditLogs: appendTenantLog(t, "ayar", `Yeni alan eklendi: ${zone.kod} (${zone.ad})`),
      }),
      { islem: "alan_ekle", detay: `${zone.kod} · ${zone.ad}` }
    );
    showToast(`Depolama alanı eklendi: ${zone.kod} (${zone.ad})`, "success");
  };

  const handleUpdateZone = (updated: StorageZone) => {
    if (requireRegisteredAccount("Depo haritasını düzenlemek için ücretsiz hesabınızı oluşturun.")) {
      return;
    }
    mutateTenant((t) => ({
      ...t,
      storageZones: (t.storageZones || []).map((z) => (z.id === updated.id ? updated : z)),
    }));
  };

  const handleDeleteZone = (zoneId: string) => {
    if (requireRegisteredAccount("Depo alanlarını silmek için ücretsiz hesabınızı oluşturun.")) {
      return;
    }
    const target = storageZones.find((z) => z.id === zoneId);
    if (!target) return;
    const ok = window.confirm(`"${target.kod} · ${target.ad}" alanı haritadan silinsin mi?`);
    if (!ok) return;
    mutateTenant(
      (t) => ({
        ...t,
        storageZones: (t.storageZones || []).filter((z) => z.id !== zoneId),
        auditLogs: appendTenantLog(t, "ayar", `Alan silindi: ${target.kod} (${target.ad})`),
      }),
      { islem: "alan_sil", detay: `${target.kod} · ${target.ad}` }
    );
    if (draft.konumZoneId === zoneId) {
      setDraft((prev) => ({ ...prev, konumZoneId: "", konumRafNo: 1, konumBolmeNo: 1 }));
    }
    showToast(`Alan silindi: ${target.kod}`, "info");
  };

  const handleApplyZonePreset = (presetZones: StorageZone[], presetName: string) => {
    if (requireRegisteredAccount("Hazır depo şablonu uygulamak için ücretsiz hesabınızı oluşturun.")) {
      return;
    }
    const ok = window.confirm(
      `"${presetName}" şablonu uygulansın mı? Mevcut harita alanları şablonla değiştirilecektir.`
    );
    if (!ok) return;
    mutateTenant(
      (t) => ({
        ...t,
        storageZones: presetZones,
        auditLogs: appendTenantLog(t, "ayar", `Harita şablonu uygulandı: ${presetName}`),
      }),
      { islem: "harita_sablon", detay: presetName }
    );
    showToast(`"${presetName}" harita şablonu yüklendi!`, "success");
  };

  const handleQuickAdjustStock = async (
    record: ProductRecord,
    delta: number,
    note?: string
  ) => {
    if (!activeTenant || !settings) return;
    const oncekiStok = record.stok;
    const yeniStok = Math.max(0, oncekiStok + delta);
    if (yeniStok === oncekiStok) return;

    const nowStr = formatDateTime();
    const updatedRecord: ProductRecord = {
      ...record,
      stok: yeniStok,
      sonStokGirisTarihi: delta > 0 ? nowStr : record.sonStokGirisTarihi || record.olusturmaTarihi,
      guncellemeTarihi: nowStr,
    };
    const nextRecords = records.map((r) => (r.id === record.id ? updatedRecord : r));
    const movement: StockMovement = {
      id: `mov_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      productId: record.id,
      barkod: record.barkod,
      urunBaslik: `${record.marka} ${record.urunAdi}`.trim(),
      tip: delta > 0 ? "giris" : "cikis",
      miktar: yeniStok - oncekiStok,
      oncekiStok,
      yeniStok,
      konumMetni: formatLocationLabel(record.konum) || undefined,
      aciklama: note,
      kullanici: activeUser.ad,
      tarih: nowStr,
    };

    mutateTenant(
      (t) => ({
        ...t,
        records: nextRecords,
        movements: [movement, ...(t.movements || [])].slice(0, 300),
        auditLogs: appendTenantLog(
          t,
          "guncelle",
          `Stok ${oncekiStok}→${yeniStok} (${record.marka} ${record.urunAdi})`,
          record.id
        ),
      }),
      {
        islem: delta > 0 ? "stok_giris" : "stok_cikis",
        detay: `${record.marka} ${record.urunAdi}: ${oncekiStok} → ${yeniStok}`,
        hedefId: record.id,
      }
    );

    const targetSheetId = settings.googleSheetId || sheetsConfig?.defaultSheetId || "";
    if (
      !isDemoMode &&
      activeTenant.limitler.sheetsSenkron &&
      sheetsConfig?.hasServiceAccount &&
      targetSheetId
    ) {
      syncAllToSheets(nextRecords, targetSheetId, settings.googleSheetSayfa).catch(() => {});
    }
  };

  const handleLocateProduct = (record: ProductRecord) => {
    setHighlightProductId(record.id);
    setActiveTab("harita");
  };

  const handleAddCategory = () => {
    if (requireRegisteredAccount("Yeni kategori eklemek için ücretsiz hesabınızı oluşturun.")) return;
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
    if (requireRegisteredAccount("Yeni ürün grubu eklemek için ücretsiz hesabınızı oluşturun.")) return;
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
    if (requireRegisteredAccount("Kategorileri düzenlemek için ücretsiz hesabınızı oluşturun.")) return;
    const target = categories.find((c) => c.id === catId);
    if (!target) return;
    const nextName = window.prompt("Kategori adını düzenle:", target.ad);
    if (!nextName || !nextName.trim()) return;
    const clean = nextName.trim();
    if (clean === target.ad) return;
    mutateTenant((t) => ({
      ...t,
      categories: t.categories.map((c) => (c.id === catId ? { ...c, ad: clean } : c)),
      records: t.records.map((r) =>
        r.kategori === target.ad ? { ...r, kategori: clean } : r
      ),
    }));
    if (draft.kategori === target.ad) {
      setDraft((prev) => ({ ...prev, kategori: clean }));
    }
  };

  const handleDeleteCategory = (catId: string) => {
    if (requireRegisteredAccount("Kategorileri silmek için ücretsiz hesabınızı oluşturun.")) return;
    const target = categories.find((c) => c.id === catId);
    if (!target) return;
    const ok = window.confirm(
      `"${target.ad}" kategorisi ve altındaki ${target.gruplar.length} grup silinsin mi?`
    );
    if (!ok) return;
    mutateTenant((t) => ({
      ...t,
      categories: t.categories.filter((c) => c.id !== catId),
    }));
    if (draft.kategori === target.ad) {
      setDraft((prev) => ({ ...prev, kategori: "", urunGrubu: "" }));
    }
    showToast(`Kategori silindi: ${target.ad}`, "info");
  };

  const handleRenameGroup = (catId: string, oldGroup: string) => {
    if (requireRegisteredAccount("Ürün gruplarını düzenlemek için ücretsiz hesabınızı oluşturun.")) return;
    const target = categories.find((c) => c.id === catId);
    const nextName = window.prompt("Grup adını düzenle:", oldGroup);
    if (!nextName || !nextName.trim()) return;
    const clean = nextName.trim();
    if (clean === oldGroup) return;
    mutateTenant((t) => ({
      ...t,
      categories: t.categories.map((c) =>
        c.id === catId
          ? { ...c, gruplar: c.gruplar.map((g) => (g === oldGroup ? clean : g)) }
          : c
      ),
      records: t.records.map((r) =>
        r.urunGrubu === oldGroup && (!target || r.kategori === target.ad)
          ? { ...r, urunGrubu: clean }
          : r
      ),
    }));
    if (draft.urunGrubu === oldGroup) {
      setDraft((prev) => ({ ...prev, urunGrubu: clean }));
    }
  };

  const handleDeleteGroup = (catId: string, groupName: string) => {
    if (requireRegisteredAccount("Ürün gruplarını silmek için ücretsiz hesabınızı oluşturun.")) return;
    const target = categories.find((c) => c.id === catId);
    if (!target) return;
    const ok = window.confirm(`"${target.ad}" içindeki "${groupName}" grubu silinsin mi?`);
    if (!ok) return;
    mutateTenant((t) => ({
      ...t,
      categories: t.categories.map((c) =>
        c.id === catId
          ? { ...c, gruplar: c.gruplar.filter((g) => g !== groupName) }
          : c
      ),
    }));
    if (draft.kategori === target.ad && draft.urunGrubu === groupName) {
      setDraft((prev) => ({ ...prev, urunGrubu: "" }));
    }
    showToast(`Grup silindi: ${groupName}`, "info");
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
      finalBarcode = generateUniqueEAN13(
        settings.barkodOneki || "290",
        targetId + 300,
        records.map((r) => r.barkod)
      );
      finalBarcodeType = "sistem";
    }

    const existing = isEditing ? records.find((r) => r.id === targetId) : undefined;
    const parsedMinStok = draft.minStok.trim() ? Math.max(0, parseInt(draft.minStok, 10) || 0) : undefined;

    const record: ProductRecord = {
      id: targetId,
      barkod: finalBarcode,
      barkodTipi: finalBarcodeType,
      marka: draft.marka.trim() || "Markasız",
      urunAdi: draft.urunAdi.trim(),
      olcu: draft.olcu.trim(),
      stok: Math.max(0, Number(draft.stok) || 0),
      minStok: parsedMinStok,
      kategori: draft.kategori.trim(),
      urunGrubu: draft.urunGrubu.trim(),
      konum: draftLocation,
      alisFiyati: parsePrice(draft.alisFiyati),
      satisFiyati: parsePrice(draft.satisFiyati),
      fotograf: draft.fotograf || undefined,
      kullanici: activeUser.ad,
      olusturmaTarihi: existing?.olusturmaTarihi || nowStr,
      sonStokGirisTarihi:
        !isEditing || (existing && Math.max(0, Number(draft.stok) || 0) > existing.stok)
          ? nowStr
          : existing?.sonStokGirisTarihi || existing?.olusturmaTarihi || nowStr,
      guncellemeTarihi: isEditing ? nowStr : undefined,
    };

    const nextRecords = isEditing
      ? records.map((r) => (r.id === targetId ? record : r))
      : [...records, record];

    const prevStock = existing?.stok ?? 0;
    const stockDelta = record.stok - prevStock;
    const locationChanged =
      isEditing && formatLocationLabel(existing?.konum) !== formatLocationLabel(record.konum);

    const movement: StockMovement | null =
      !isEditing || stockDelta !== 0 || locationChanged
        ? {
            id: `mov_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            productId: targetId,
            barkod: record.barkod,
            urunBaslik: `${record.marka} ${record.urunAdi}`.trim(),
            tip: !isEditing
              ? "giris"
              : locationChanged && stockDelta === 0
                ? "transfer"
                : stockDelta > 0
                  ? "giris"
                  : stockDelta < 0
                    ? "cikis"
                    : "sayim",
            miktar: stockDelta,
            oncekiStok: prevStock,
            yeniStok: record.stok,
            konumMetni: formatLocationLabel(record.konum) || undefined,
            aciklama: !isEditing
              ? "Yeni ürün girişi"
              : locationChanged
                ? `Konum güncellendi: ${formatLocationLabel(record.konum) || "Konumsuz"}`
                : "Sayım güncellemesi",
            kullanici: activeUser.ad,
            tarih: nowStr,
          }
        : null;

    const logDetail = JSON.stringify({
      marka: record.marka,
      urun_adi: record.urunAdi || null,
      stok: record.stok,
      konum: formatLocationLabel(record.konum) || null,
      barkod: record.barkod,
    });

    mutateTenant(
      (t) => ({
        ...t,
        records: nextRecords,
        movements: movement
          ? [movement, ...(t.movements || [])].slice(0, 300)
          : t.movements || [],
        auditLogs: appendTenantLog(t, isEditing ? "guncelle" : "kaydet", logDetail, targetId),
      }),
      {
        islem: isEditing ? "guncelle" : "kaydet",
        detay: logDetail,
        hedefId: targetId,
      }
    );

    // Sync with Google Sheets automatically if enabled in tenant plan & configured (disabled in demo mode)
    const targetSheetId = settings.googleSheetId || sheetsConfig?.defaultSheetId || "";
    let sheetsSyncedMsg = "";
    if (
      !isDemoMode &&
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
    setDetectedPackSize(null);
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
      minStok: record.minStok !== undefined ? String(record.minStok) : "",
      kategori: record.kategori,
      urunGrubu: record.urunGrubu,
      konumZoneId: record.konum?.zoneId || "",
      konumRafNo: record.konum?.rafNo || 1,
      konumBolmeNo: record.konum?.bolmeNo || 1,
      alisFiyati: record.alisFiyati !== null ? String(record.alisFiyati) : "",
      satisFiyati: record.satisFiyati !== null ? String(record.satisFiyati) : "",
      fotograf: record.fotograf || "",
    });
    setActiveTab("giris");
    setStep(6);
  };

  const handleDeleteRecord = async (record: ProductRecord) => {
    const ok = window.confirm(`#${record.id} (${record.marka} ${record.urunAdi}) silinsin mi?`);
    if (!ok) return;
    const nextRecords = records.filter((r) => r.id !== record.id);
    mutateTenant(
      (t) => ({
        ...t,
        records: nextRecords,
        auditLogs: appendTenantLog(t, "sil", `${record.marka} ${record.urunAdi}`, record.id),
      }),
      { islem: "sil", detay: `${record.marka} ${record.urunAdi}`, hedefId: record.id }
    );
    if (draft.editingId === record.id) {
      setDraft(EMPTY_DRAFT);
      setStep(1);
    }

    const targetSheetId = settings?.googleSheetId || sheetsConfig?.defaultSheetId || "";
    if (
      !isDemoMode &&
      activeTenant?.limitler.sheetsSenkron &&
      sheetsConfig?.hasServiceAccount &&
      targetSheetId
    ) {
      try {
        const res = await syncAllToSheets(nextRecords, targetSheetId, settings?.googleSheetSayfa);
        if (res.success) {
          mutateTenant((t) => ({
            ...t,
            settings: { ...t.settings, sonSheetsSenkron: formatTime() },
          }));
        }
      } catch {
        // Local delete already saved
      }
    }

    showToast(`#${record.id} silindi.`, "info");
  };

  // STEP 3: Free Browser Voice Stock Counter (Web Speech API - Turkish)
  const parseTurkishSpokenNumber = (transcript: string): number | null => {
    const digits = transcript.match(/\d+/);
    if (digits) return parseInt(digits[0], 10);
    const words: Record<string, number> = {
      sıfır: 0, bir: 1, iki: 2, üç: 3, dört: 4, beş: 5, altı: 6, yedi: 7, sekiz: 8, dokuz: 9,
      on: 10, yirmi: 20, otuz: 30, kırk: 40, elli: 50, altmış: 60, yetmiş: 70, seksen: 80, doksan: 90,
      yüz: 100, bin: 1000,
    };
    const tokens = transcript.toLocaleLowerCase("tr-TR").split(/\s+/);
    let total = 0;
    let current = 0;
    let matched = false;
    for (const tok of tokens) {
      if (tok in words) {
        matched = true;
        const val = words[tok];
        if (val === 100) {
          current = (current || 1) * 100;
        } else if (val === 1000) {
          total += (current || 1) * 1000;
          current = 0;
        } else {
          current += val;
        }
      }
    }
    return matched ? total + current : null;
  };

  const handleVoiceStockInput = () => {
    if (typeof window === "undefined") return;
    type SpeechRecCtor = new () => {
      lang: string;
      interimResults: boolean;
      maxAlternatives: number;
      onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
      onerror: (() => void) | null;
      onend: (() => void) | null;
      start: () => void;
    };
    const w = window as unknown as {
      SpeechRecognition?: SpeechRecCtor;
      webkitSpeechRecognition?: SpeechRecCtor;
    };
    const Rec = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Rec) {
      showToast("Bu tarayıcıda sesli giriş desteklenmiyor.", "info");
      return;
    }
    try {
      const rec = new Rec();
      rec.lang = "tr-TR";
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      setIsVoiceListening(true);
      rec.onresult = (ev) => {
        const spoken = ev.results?.[0]?.[0]?.transcript || "";
        const num = parseTurkishSpokenNumber(spoken);
        if (num !== null && num >= 0) {
          setDraft((prev) => ({ ...prev, stok: num }));
          showToast(`Sesle algılandı: ${num} adet ("${spoken}")`, "success");
        } else {
          showToast(`Sayı anlaşılamadı: "${spoken}"`, "error");
        }
      };
      rec.onerror = () => {
        setIsVoiceListening(false);
        showToast("Ses algılanamadı, tekrar deneyin.", "error");
      };
      rec.onend = () => setIsVoiceListening(false);
      rec.start();
    } catch {
      setIsVoiceListening(false);
    }
  };

  const handleCancelEdit = () => {
    setEditConfirmOpen(false);
    setDraft(EMPTY_DRAFT);
    setDetectedPackSize(null);
    setStep(1);
    showToast("Değişiklik yapılmadan çıkıldı.", "info");
  };

  // Excel export handler (checks demo mode & tenant feature flag + opens Share/Inspect/Open popup)
  const handleExportExcel = (list?: ProductRecord[]) => {
    if (requireRegisteredAccount("Excel (.xlsx) olarak dışa aktarmak için ücretsiz hesabınızı oluşturun.")) {
      return;
    }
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
    const exported = exportToExcel(target, `${activeTenant.slug}-urunler.xlsx`);
    setLastExcelExport(exported);
    setExcelModalReviewInitial(false);
    setExcelModalOpen(true);
    mutateTenant((t) => ({
      ...t,
      settings: { ...t.settings, sonExcelGuncelleme: formatTime() },
    }));
    showToast(`Excel hazır (${target.length} kayıt).`, "success");
  };

  const handleReviewLastExport = () => {
    if (!lastExcelExport) return;
    setExcelModalReviewInitial(true);
    setExcelModalOpen(true);
  };

  // Excel import handler: imports rows directly into the company's isolated DB
  const handleImportExcel = async (file: File) => {
    if (requireRegisteredAccount("Excel dosyasından ürün yüklemek için ücretsiz hesabınızı oluşturun.")) {
      return;
    }
    if (!activeTenant || !settings) return;
    try {
      const imported = await importFromExcel(
        file,
        nextRowId,
        settings.barkodOneki || "290",
        activeUser.ad,
        records.map((r) => r.barkod)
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
      const nextRecords = [...records, ...toAdd];
      mutateTenant(
        (t) => ({
          ...t,
          records: nextRecords,
          auditLogs: appendTenantLog(
            t,
            "kaydet",
            `Excel içe aktarma: ${toAdd.length} ürün (${file.name})`
          ),
        }),
        { islem: "excel_ice_aktar", detay: `${toAdd.length} ürün (${file.name})` }
      );

      const targetSheetId = settings.googleSheetId || sheetsConfig?.defaultSheetId || "";
      if (
        activeTenant.limitler.sheetsSenkron &&
        sheetsConfig?.hasServiceAccount &&
        targetSheetId
      ) {
        try {
          const res = await syncAllToSheets(nextRecords, targetSheetId, settings.googleSheetSayfa);
          if (res.success) {
            mutateTenant((t) => ({
              ...t,
              settings: { ...t.settings, sonSheetsSenkron: formatTime() },
            }));
          }
        } catch {
          // Local import already saved
        }
      }

      const skipped = imported.length - toAdd.length;
      showToast(
        skipped > 0
          ? `${toAdd.length} ürün aktarıldı (${skipped} satır plan limiti nedeniyle atlandı).`
          : `${toAdd.length} ürün Excel'den firma veritabanına aktarıldı!`,
        skipped > 0 ? "info" : "success"
      );
    } catch (err: unknown) {
      showToast(
        err instanceof Error ? err.message : "Excel dosyası okunurken hata oluştu.",
        "error"
      );
    }
  };

  const handlePrintLabels = (items: ProductRecord[]) => {
    if (requireRegisteredAccount("Barkod etiketi PDF dışa aktarmak için ücretsiz hesabınızı oluşturun.")) {
      return;
    }
    if (!activeTenant) return;
    if (!activeTenant.limitler.etiketPdf) {
      showToast("Etiket PDF özelliği paketinizde kapalı.", "error");
      return;
    }
    setPrintRecords(items);
  };

  // System Tab: Save & Sync Settings (Admin only; blocked in demo mode)
  const handleSaveAndSyncSettings = async (nextSettings: SystemSettings) => {
    if (
      requireRegisteredAccount(
        "Google E-Tablolar bağlantısı ve sistem ayarlarını kaydetmek için ücretsiz hesabınızı oluşturun."
      )
    ) {
      return;
    }
    if (!activeTenant) return;
    if (activeUser.rol !== "Yönetici") {
      showToast(t("adminOnlyNotice"), "error");
      return;
    }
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

  // User Management handlers (Admin only + enforces max users & unique username; blocked in demo)
  const handleAddUser = (ad: string, pin: string, rol: UserRole) => {
    if (requireRegisteredAccount("Yeni personel hesabı eklemek için ücretsiz hesabınızı oluşturun.")) {
      return;
    }
    if (!activeTenant) return;
    if (activeUser.rol !== "Yönetici") {
      showToast(t("adminOnlyNotice"), "error");
      return;
    }
    const cleanAd = ad.trim();
    if (users.some((u) => u.ad.toLocaleLowerCase("tr-TR") === cleanAd.toLocaleLowerCase("tr-TR"))) {
      showToast(`"${cleanAd}" kullanıcı adı zaten mevcut.`, "error");
      return;
    }
    if (users.length >= activeTenant.limitler.maksKullanici) {
      showToast(
        `Plan kullanıcı limitine ulaştınız (${activeTenant.limitler.maksKullanici} kullanıcı).`,
        "error"
      );
      return;
    }
    const item: UserItem = {
      id: `u_${Date.now()}`,
      ad: cleanAd,
      pin,
      rol,
      aktif: true,
    };
    mutateTenant((t) => ({ ...t, users: [...t.users, item] }));
    showToast(`Kullanıcı eklendi: ${cleanAd}`, "success");
  };

  const handleChangeUserPin = (userId: string) => {
    if (requireRegisteredAccount("Kullanıcı PIN ayarlarını değiştirmek için ücretsiz hesabınızı oluşturun.")) {
      return;
    }
    if (activeUser.rol !== "Yönetici" && userId !== activeUser.id) {
      showToast(t("adminOnlyNotice"), "error");
      return;
    }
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
    if (requireRegisteredAccount("Kullanıcı yetkilerini yönetmek için ücretsiz hesabınızı oluşturun.")) {
      return;
    }
    if (activeUser.rol !== "Yönetici") {
      showToast(t("adminOnlyNotice"), "error");
      return;
    }
    mutateTenant((t) => ({
      ...t,
      users: t.users.map((u) => (u.id === userId ? { ...u, aktif: !u.aktif } : u)),
    }));
  };

  const handleSwitchUser = (user: UserItem) => {
    if (user.id === activeUser.id || !activeTenant) return;
    const enteredPin = window.prompt(`"${user.ad}" hesabına geçmek için PIN girin:`);
    if (enteredPin === null) return;
    if (enteredPin.trim() !== user.pin) {
      showToast("Hatalı PIN!", "error");
      return;
    }
    setActiveUserId(user.id);
    saveCustomerSession(activeTenant.id, user.id);
    showToast(`Aktif kullanıcı: ${user.ad}`, "success");
  };

  const handleLoginSuccess = (tenant: Tenant, user: UserItem, updatedDb?: SaasDatabase) => {
    if (updatedDb) setDb(updatedDb);
    setIsDemoMode(false);
    setDemoTenant(null);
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
    setIsDemoMode(false);
    setDemoTenant(null);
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
      <main className="min-h-dvh bg-[#eff3f7] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-[#1e4b75] animate-spin" />
      </main>
    );
  }

  // Global Maintenance Mode Screen
  if (db.maintenanceMode) {
    return (
      <main className="min-h-dvh bg-[#eff3f7] flex items-center justify-center p-4 ios-screen-enter">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-lg p-6 max-w-md w-full text-center flex flex-col items-center gap-3">
          <div className="w-14 h-14 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center">
            <Wrench className="w-7 h-7" />
          </div>
          <h1 className="text-xl font-bold text-slate-900">{t("maintenanceTitle")}</h1>
          <p className="text-sm text-slate-600 leading-relaxed">{t("maintenanceDesc")}</p>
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
        isMobileApp={initialClient.isMobileApp}
        onLoginSuccess={handleLoginSuccess}
      />
    );
  }

  // Suspended or Subscription Expired Tenant Screen
  const isExpired = isSubscriptionExpired(activeTenant.abonelikBitis);
  if (activeTenant.durum === "Askıda" || isExpired) {
    return (
      <main className="min-h-dvh bg-[#eff3f7] flex items-center justify-center p-4 ios-screen-enter">
        <div className="bg-white rounded-2xl border border-red-200 shadow-lg p-6 max-w-md w-full text-center flex flex-col items-center gap-3">
          <div className="w-14 h-14 rounded-2xl bg-red-100 text-red-600 flex items-center justify-center">
            <Lock className="w-7 h-7" />
          </div>
          <h1 className="text-xl font-bold text-slate-900">
            {isExpired ? t("expiredTitle") : t("suspendedTitle")}
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            <strong>{activeTenant.ad}</strong>{" "}
            {isExpired
              ? `${t("expiredDesc")} (${activeTenant.abonelikBitis})`
              : "çalışma alanı şu anda Askıda durumundadır. Erişimi yeniden açmak için sistem yöneticinizle iletişime geçin."}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2 mt-2">
            <button
              type="button"
              onClick={handleLogout}
              className="px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-sm font-semibold cursor-pointer"
            >
              {t("switchCompanyLogin")}
            </button>
          </div>
        </div>
      </main>
    );
  }

  const currentStepKey = STEP_KEYS.find((m) => m.num === step)?.key || "step1Short";
  const currentStepLabel = t(currentStepKey);
  const displayRowNumber = draft.editingId ?? nextRowId;

  return (
    <div className="min-h-dvh bg-[#eff3f7] text-slate-900 flex flex-col overflow-x-hidden">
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
              ? "bg-red-600 text-white border-red-700"
              : toast.type === "info"
                ? "bg-[#1e4b75] text-white border-[#153654]"
                : "bg-emerald-600 text-white border-emerald-700"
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

      {/* OCR Loading Overlay (Captured photo preview + live stage + smooth progress bar) */}
      {isOcrLoading && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 no-print">
          <div className="bg-white rounded-2xl p-5 shadow-2xl border border-slate-200 flex flex-col items-center gap-3 max-w-xs w-full text-center">
            {ocrPreviewImage && (
              <div className="relative w-24 h-24 rounded-xl overflow-hidden border-2 border-[#1e4b75]/40 shadow-sm">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={ocrPreviewImage}
                  alt="OCR Preview"
                  className="w-full h-full object-cover opacity-80"
                />
                <div className="absolute inset-0 bg-slate-900/35 flex items-center justify-center">
                  <Loader2 className="w-8 h-8 text-white animate-spin" />
                </div>
              </div>
            )}
            {!ocrPreviewImage && <Loader2 className="w-9 h-9 text-[#1e4b75] animate-spin" />}
            <div className="font-bold text-slate-900 text-sm">
              {ocrMessage || t("ocrAnalyzing")}
            </div>
            <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full bg-[#1e4b75] transition-all duration-300"
                style={{ width: `${Math.max(10, ocrProgress)}%` }}
              />
            </div>
            <div className="text-[11px] font-mono font-bold text-[#1e4b75]">
              %{Math.max(10, ocrProgress)}
            </div>
            <p className="text-[11px] text-slate-500 leading-relaxed">
              {t("ocrProcessingDesc")}
            </p>
          </div>
        </div>
      )}

      {/* QR Modal */}
      <QrCodeModal open={qrModalOpen} url={tenantQrUrl} onClose={() => setQrModalOpen(false)} />

      {/* Excel Export Share / Inspect / Open Modal */}
      <ExcelExportModal
        key={excelModalOpen ? `${lastExcelExport?.createdAt}-${excelModalReviewInitial}` : "closed"}
        open={excelModalOpen}
        exportData={lastExcelExport}
        initialReviewOpen={excelModalReviewInitial}
        onClose={() => setExcelModalOpen(false)}
      />

      {/* Elder-Friendly Step-by-Step Guide Modal */}
      <QuickGuideModal open={guideOpen} onClose={() => setGuideOpen(false)} />

      {/* Hesabı Yükselt Modal (Doğrudan ergnumut21@gmail.com'a mail gönderir) */}
      <UpgradeAccountModal
        key={upgradeOpen ? "open" : "closed"}
        open={upgradeOpen}
        tenantName={activeTenant.ad}
        tenantSlug={activeTenant.slug}
        userName={activeUser.ad}
        currentPlan={activeTenant.plan}
        defaultContact={activeTenant.telefon || activeTenant.eposta || ""}
        recordCount={records.length}
        onClose={() => setUpgradeOpen(false)}
      />

      {/* Edit Confirmation Modal (Yanlışlıkla düzenleme koruması) */}
      {editConfirmOpen && draft.editingId !== null && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-4 no-print">
          <div className="w-full max-w-sm bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden ios-modal-enter">
            <div className="bg-amber-500 text-slate-950 px-5 py-4 flex items-center gap-2.5">
              <Pencil className="w-5 h-5 shrink-0" />
              <div>
                <h3 className="font-extrabold text-base leading-tight">
                  Değişiklikleri Onayla
                </h3>
                <p className="text-xs font-semibold opacity-85">
                  Satır #{draft.editingId} düzenleniyor
                </p>
              </div>
            </div>
            <div className="p-5 flex flex-col gap-3">
              <p className="text-sm text-slate-700 leading-relaxed">
                <strong>
                  {[draft.marka, draft.urunAdi].filter(Boolean).join(" ") || `#${draft.editingId}`}
                </strong>{" "}
                kaydında yaptığınız değişiklikleri kaydetmek istiyor musunuz? Yanlışlıkla
                bastıysanız değiştirmeden çıkabilirsiniz.
              </p>
              <button
                type="button"
                onClick={() => {
                  setEditConfirmOpen(false);
                  void handleSaveRecord();
                }}
                className="w-full h-12 rounded-2xl bg-[#16a34a] hover:bg-[#15803d] text-white font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer shadow-sm"
              >
                <Check className="w-4 h-4" />
                Evet, Değişiklikleri Onayla
              </button>
              <button
                type="button"
                onClick={handleCancelEdit}
                className="w-full h-12 rounded-2xl bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <X className="w-4 h-4" />
                Değiştirmeden Çık
              </button>
              <button
                type="button"
                onClick={() => setEditConfirmOpen(false)}
                className="w-full h-10 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs cursor-pointer"
              >
                Düzenlemeye Devam Et
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Label Print Modal */}
      <LabelPrintModal records={printRecords} onClose={() => setPrintRecords([])} />

      {/* Step 3 Auto Stock Count Modal (Visual AI Count + Rapid Barcode +1) */}
      <StockAutoCountModal
        key={autoCountModal.open ? autoCountModal.tab : "closed"}
        open={autoCountModal.open}
        initialTab={autoCountModal.tab}
        productHint={`${draft.marka} ${draft.urunAdi}`.trim()}
        onApplyExact={(count) => {
          setDraft((prev) => ({ ...prev, stok: count }));
          showToast(`Stok adedi ${count} olarak ayarlandı!`, "success");
        }}
        onAddCount={(delta) => {
          setDraft((prev) => ({ ...prev, stok: prev.stok + delta }));
          showToast(`Stoğa +${delta} eklendi!`, "success");
        }}
        onClose={() => setAutoCountModal((prev) => ({ ...prev, open: false }))}
      />

      {/* Demo Mode Upsell / Register Modal */}
      {demoPromptReason && (
        <div className="fixed inset-0 z-50 bg-slate-900/65 backdrop-blur-xs flex items-center justify-center p-4 no-print">
          <div className="w-full max-w-sm bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
            <div className="bg-[#1e4b75] text-white px-5 py-4 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-bold text-sm">
                <Sparkles className="w-4 h-4 text-amber-300" />
                <span>Ücretsiz Hesap Oluşturun</span>
              </div>
              <button
                type="button"
                onClick={() => setDemoPromptReason(null)}
                aria-label="Kapat"
                className="p-1 rounded-lg hover:bg-white/15 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 flex flex-col gap-4">
              <p className="text-sm text-slate-700 leading-relaxed">{demoPromptReason}</p>
              <div className="rounded-xl bg-[#eef5fc] border border-[#1e4b75]/20 p-3 text-xs text-slate-700 leading-relaxed">
                Kendi işletmenize özel izole veritabanı, sınırsız kategori/grup düzenleme, Excel
                içe/dışa aktarma ve Google E-Tablolar bağlantısı anında açılır — doğrulama veya kart
                gerekmez.
              </div>
              <div className="flex flex-col gap-2">
                <Link
                  href="/login?mode=register"
                  className="w-full h-11 rounded-xl bg-[#1f8f45] hover:bg-[#187638] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-xs"
                >
                  <UserPlus className="w-4 h-4" />
                  Ücretsiz Kayıt Ol
                </Link>
                <Link
                  href="/login"
                  className="w-full h-10 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 font-semibold text-xs flex items-center justify-center"
                >
                  Zaten Hesabım Var · Giriş Yap
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Demo Mode Top Banner */}
      {isDemoMode && (
        <div className="bg-emerald-600 text-white px-3 py-2 text-xs font-semibold flex items-center justify-between gap-2 no-print">
          <div className="flex items-center gap-1.5 min-w-0">
            <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0" />
            <span className="truncate">
              Canlı Demo Modu · Tüm özellikleri açmak için ücretsiz kayıt olun
            </span>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <Link
              href="/login?mode=register"
              className="px-2.5 py-1 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-[11px]"
            >
              Kayıt Ol
            </Link>
            <Link
              href="/login"
              className="px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-white font-semibold text-[11px]"
            >
              Giriş
            </Link>
          </div>
        </div>
      )}

      {/* Global Announcement Banner (Set by Super Admin) */}
      {db.globalAnnouncement.trim() && (
        <div className="bg-amber-400 text-slate-950 px-3 py-1.5 text-xs font-semibold text-center flex items-center justify-center gap-2 no-print">
          <Megaphone className="w-3.5 h-3.5 shrink-0" />
          <span>{db.globalAnnouncement}</span>
        </div>
      )}

      {/* =====================================================================
          TOP NAVY HEADER BAR
          ===================================================================== */}
      <header className="sticky top-0 z-30 bg-[#1e4b75] text-white shadow-sm safe-top no-print">
        <div className="max-w-xl mx-auto px-3 py-2.5 flex items-center justify-between gap-2">
          {/* Left: Logo + User + Status Pill */}
          <div className="flex items-center gap-1.5 min-w-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/icon-192.svg"
              alt="StokNet"
              className="w-7 h-7 rounded-lg shrink-0"
            />
            <button
              type="button"
              onClick={() => setActiveTab("sistem")}
              className="font-bold text-sm sm:text-base tracking-tight hover:underline cursor-pointer shrink-0"
            >
              {activeUser.ad}
            </button>

            {draft.editingId !== null ? (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#f5b800] text-slate-900 text-xs font-bold shadow-xs truncate">
                <Pencil className="w-3 h-3 shrink-0" />
                {t("editing")}: #{draft.editingId}
              </span>
            ) : (
              <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-white/15 text-white/95 text-xs font-medium shrink-0">
                {t("newRow")}
              </span>
            )}
          </div>

          {/* Right: Live Dot + Total / Today Counter */}
          <div className="flex items-center gap-1.5 text-xs text-white/90 font-medium shrink-0">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.9)]" />
            <span className="whitespace-nowrap">
              {t("total")} {records.length} · {t("today")} {todayCount}
            </span>
          </div>
        </div>
      </header>

      {/* Active Tenant + Session Mini Pill Bar */}
      <div className="max-w-xl w-full mx-auto px-3 pt-2 pb-1 flex items-center justify-between gap-2 no-print">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/90 border border-[#1e4b75]/25 text-[#1e4b75] text-xs font-medium shadow-2xs truncate">
          <User className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">
            {activeUser.ad} #{displayRowNumber}
            {activeTab === "giris" ? ` · ${currentStepLabel}` : ""}
          </span>
        </div>

        <div className="inline-flex items-center gap-1.5 max-w-[70%]">
          {!isDemoMode && (
            <button
              type="button"
              onClick={() => setUpgradeOpen(true)}
              title="Hesabı Yükselt"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white text-xs font-extrabold shadow-xs cursor-pointer shrink-0"
            >
              <Crown className="w-3.5 h-3.5" />
              <span>Yükselt</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setGuideOpen(true)}
            title="Nasıl Kullanılır?"
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-900 text-xs font-extrabold shadow-2xs cursor-pointer shrink-0"
          >
            <HelpCircle className="w-3.5 h-3.5 text-amber-600" />
            <span>Rehber</span>
          </button>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white border border-slate-200 text-slate-700 text-xs font-semibold shadow-2xs truncate">
            <Building2 className="w-3.5 h-3.5 text-[#1e4b75] shrink-0" />
            <span className="truncate">{activeTenant.ad}</span>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            title="Çıkış Yap"
            aria-label="Çıkış Yap"
            className="p-1.5 rounded-full bg-white border border-slate-200 hover:bg-red-50 hover:border-red-200 text-slate-500 hover:text-red-600 shadow-2xs cursor-pointer shrink-0"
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
            <nav aria-label="Steps" className="grid grid-cols-6 gap-1 mb-3 bg-[#eff3f7] pt-1">
              {STEP_KEYS.map((s) => {
                const isActive = step === s.num;
                const isDone = step > s.num;
                return (
                  <button
                    key={s.num}
                    type="button"
                    onClick={() => setStep(s.num)}
                    className={`flex flex-col items-center pb-1.5 border-b-[3px] transition-all cursor-pointer ${
                      isActive
                        ? "border-[#1e4b75] text-[#1e4b75] font-bold"
                        : isDone
                          ? "border-emerald-600 text-emerald-700 font-semibold"
                          : "border-slate-300/80 text-slate-500 font-medium"
                    }`}
                  >
                    <span className="text-xs leading-tight">{s.num}</span>
                    <span className="text-[11px] leading-tight truncate max-w-full">
                      {t(s.key)}
                    </span>
                  </button>
                );
              })}
            </nav>

            {/* Düzenleme Modu Koruma Çubuğu (Tüm adımlarda görünür — yanlışlıkla tıklama koruması) */}
            {draft.editingId !== null && (
              <div className="mb-3 rounded-2xl bg-[#fef7e0] border-2 border-amber-400 p-3 flex flex-col gap-2 shadow-xs ios-screen-enter">
                <div className="flex items-center justify-between gap-2 text-xs sm:text-sm font-extrabold text-amber-950">
                  <span className="inline-flex items-center gap-1.5 truncate">
                    <Pencil className="w-4 h-4 text-amber-700 shrink-0" />
                    Düzenleme Modu: Satır #{draft.editingId}
                  </span>
                  <span className="text-[11px] font-semibold text-amber-800 shrink-0">
                    Kayıt korunuyor
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={handleCancelEdit}
                    className="h-10 px-3 rounded-xl bg-white hover:bg-red-50 border border-red-300 text-red-700 text-xs font-extrabold inline-flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                    Değiştirmeden Çık
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditConfirmOpen(true)}
                    className="h-10 px-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-extrabold inline-flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" />
                    Değişiklikleri Onayla
                  </button>
                </div>
              </div>
            )}

            {/* STEP 1: BARKOD */}
            {step === 1 && (
              <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-4 flex flex-col gap-3">
                <h1 className="text-lg font-bold text-[#1e4b75]">{t("step1Title")}</h1>

                <LiveCameraBox
                  ref={barcodeCamRef}
                  mode="barcode"
                  active={activeTab === "giris" && step === 1}
                  onBarcodeDetected={handleBarcodeDetected}
                />

                <p className="text-xs text-slate-500">{t("step1Hint")}</p>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    {t("barcodeNumber")}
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
                      placeholder={t("barcodePlaceholder")}
                      className="flex-1 h-12 px-3.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#1e4b75] focus:ring-2 focus:ring-[#1e4b75]/15"
                    />
                    <button
                      type="button"
                      onClick={() => barcodeCamRef.current?.flipCamera()}
                      aria-label="Flip camera"
                      className="w-12 h-12 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 flex items-center justify-center text-[#1e4b75] active:scale-95 transition-all cursor-pointer shrink-0"
                    >
                      <RefreshCw className="w-5 h-5" />
                    </button>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleBarcodePhotoCapture}
                  className="w-full h-11 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-sm font-semibold flex items-center justify-center gap-2 active:scale-[0.99] transition-all cursor-pointer"
                >
                  <Camera className="w-4 h-4 text-[#1e4b75]" />
                  {t("captureWithCamera")}
                </button>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => barcodeFileRef.current?.click()}
                    className="h-11 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 active:scale-[0.99] transition-all cursor-pointer"
                  >
                    <ImageIcon className="w-4 h-4 text-emerald-600" />
                    {t("pickFromGallery")}
                  </button>

                  <button
                    type="button"
                    onClick={handleGenerateSystemBarcode}
                    className="h-11 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 active:scale-[0.99] transition-all cursor-pointer"
                  >
                    <Tag className="w-4 h-4 text-amber-500" />
                    {t("noBarcodeGenerate")}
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
                  className="w-full h-12 rounded-xl bg-[#1e4b75] hover:bg-[#173c5e] text-white text-sm font-bold flex items-center justify-center gap-2 active:scale-[0.99] transition-all cursor-pointer"
                >
                  <Check className="w-4 h-4 stroke-[2.5]" />
                  {t("labelAsBarcode")}
                </button>
              </div>
            )}

            {/* STEP 2: MARKA & ÜRÜN ADI */}
            {step === 2 && (
              <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-4 flex flex-col gap-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h1 className="text-lg font-bold text-[#1e4b75]">{t("step2Title")}</h1>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {t("barcodeLabel")}:{" "}
                      {draft.barkod ? (
                        <span className="font-mono font-semibold text-slate-700">
                          {draft.barkod}
                          {draft.barkodTipi === "sistem" ? " (sistem)" : ""}
                        </span>
                      ) : (
                        t("systemWillAssign")
                      )}
                    </p>
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-bold shrink-0">
                    {t("ocrBadge")}
                  </span>
                </div>

                <LiveCameraBox
                  ref={ocrCamRef}
                  mode="ocr"
                  active={activeTab === "giris" && step === 2}
                />

                <p className="text-xs text-slate-500">{t("step2Hint")}</p>

                <button
                  type="button"
                  onClick={handleOcrLiveCapture}
                  disabled={isOcrLoading}
                  className="w-full h-12 rounded-xl bg-[#1e4b75] hover:bg-[#173c5e] text-white text-sm font-bold flex items-center justify-center gap-2 active:scale-[0.99] transition-all cursor-pointer disabled:opacity-60"
                >
                  {isOcrLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Camera className="w-4 h-4" />}
                  {isOcrLoading ? ocrMessage || t("ocrAnalyzing") : t("captureAndReadOcr")}
                </button>

                <button
                  type="button"
                  onClick={() => ocrCameraFileRef.current?.click()}
                  disabled={isOcrLoading}
                  className="w-full h-11 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-sm font-semibold flex items-center justify-center gap-2 active:scale-[0.99] transition-all cursor-pointer disabled:opacity-60"
                >
                  <Smartphone className="w-4 h-4 text-[#1e4b75]" />
                  {t("hdCameraApp")}
                </button>

                <button
                  type="button"
                  onClick={() => ocrGalleryFileRef.current?.click()}
                  disabled={isOcrLoading}
                  className="w-full h-11 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-sm font-semibold flex items-center justify-center gap-2 active:scale-[0.99] transition-all cursor-pointer disabled:opacity-60"
                >
                  <ImageIcon className="w-4 h-4 text-emerald-600" />
                  {t("pickFromGallery")}
                </button>

                <div className="rounded-xl bg-[#f1f5f9] px-3 py-2.5 text-xs text-slate-600 leading-relaxed">
                  {t("step2InfoBanner")}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    {t("brand")}
                  </label>
                  <input
                    type="text"
                    value={draft.marka}
                    onChange={(e) => setDraft((prev) => ({ ...prev, marka: e.target.value }))}
                    placeholder={t("brandPlaceholder")}
                    className="w-full h-11 px-3.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-[#1e4b75] focus:ring-2 focus:ring-[#1e4b75]/15"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    {t("productName")}
                  </label>
                  <textarea
                    rows={2}
                    value={draft.urunAdi}
                    onChange={(e) => setDraft((prev) => ({ ...prev, urunAdi: e.target.value }))}
                    placeholder={t("productNamePlaceholder")}
                    className="w-full p-3 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-[#1e4b75] focus:ring-2 focus:ring-[#1e4b75]/15 resize-y"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    {t("sizeSpec")}
                  </label>
                  <input
                    type="text"
                    value={draft.olcu}
                    onChange={(e) => setDraft((prev) => ({ ...prev, olcu: e.target.value }))}
                    placeholder={t("sizePlaceholder")}
                    className="w-full h-11 px-3.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#1e4b75] focus:ring-2 focus:ring-[#1e4b75]/15"
                  />
                </div>

                {draft.fotograf && (
                  <div className="relative w-24 h-24 rounded-xl overflow-hidden border border-slate-300">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={draft.fotograf}
                      alt={t("photo")}
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => setDraft((prev) => ({ ...prev, fotograf: "" }))}
                      aria-label={t("delete")}
                      className="absolute top-1 right-1 w-6 h-6 rounded-full bg-slate-900/75 text-white flex items-center justify-center"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => productPhotoCamRef.current?.click()}
                  className="w-full h-11 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-sm font-semibold flex items-center justify-center gap-2 active:scale-[0.99] transition-all cursor-pointer"
                >
                  <Camera className="w-4 h-4 text-slate-600" />
                  {t("takeProductPhoto")}
                </button>

                <button
                  type="button"
                  onClick={() => productPhotoGalleryRef.current?.click()}
                  className="w-full h-11 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-sm font-semibold flex items-center justify-center gap-2 active:scale-[0.99] transition-all cursor-pointer"
                >
                  <ImageIcon className="w-4 h-4 text-emerald-600" />
                  {t("pickProductPhoto")}
                </button>
              </div>
            )}

            {/* STEP 3: STOK ADEDİ */}
            {step === 3 && (
              <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-4 flex flex-col gap-4">
                <div>
                  <h1 className="text-lg font-bold text-[#1e4b75]">{t("step3Title")}</h1>
                  {(draft.marka || draft.urunAdi) && (
                    <p className="text-xs text-slate-500 mt-0.5">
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
                    className="w-16 h-16 rounded-2xl border border-slate-300 bg-white hover:bg-slate-50 flex items-center justify-center text-slate-800 active:scale-95 transition-all cursor-pointer shrink-0"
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
                    className="flex-1 min-w-0 h-16 rounded-2xl border-2 border-[#1e4b75] bg-white text-center text-3xl font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1e4b75]/20"
                  />

                  <button
                    type="button"
                    onClick={() => setDraft((prev) => ({ ...prev, stok: prev.stok + 1 }))}
                    aria-label="Artır"
                    className="w-16 h-16 rounded-2xl border border-slate-300 bg-white hover:bg-slate-50 flex items-center justify-center text-slate-800 active:scale-95 transition-all cursor-pointer shrink-0"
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
                      className="h-9 px-3.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold active:scale-95 transition-all cursor-pointer"
                    >
                      +{inc}
                    </button>
                  ))}
                  {detectedPackSize && detectedPackSize > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        setDraft((prev) => ({ ...prev, stok: prev.stok + detectedPackSize }))
                      }
                      className="h-9 px-3.5 rounded-xl border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold active:scale-95 transition-all cursor-pointer"
                    >
                      +{detectedPackSize} (1 Koli)
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setDraft((prev) => ({ ...prev, stok: 0 }))}
                    className="h-9 px-3.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold active:scale-95 transition-all cursor-pointer"
                  >
                    {t("reset")}
                  </button>
                </div>

                {/* Automatic Stock Counting Bar (Visual AI + Rapid Barcode +1 + Voice) */}
                <div className="pt-2 border-t border-slate-100 flex flex-col gap-2">
                  <div className="text-[11px] font-bold text-[#1e4b75] flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                    Otomatik Stok Sayım Araçları (Ücretsiz)
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => setAutoCountModal({ open: true, tab: "visual" })}
                      className="h-11 px-2 rounded-xl bg-[#1e4b75] hover:bg-[#173c5e] text-white text-xs font-bold flex flex-col items-center justify-center gap-0.5 active:scale-95 transition-all cursor-pointer"
                    >
                      <Camera className="w-4 h-4" />
                      <span className="text-[11px] leading-tight">Kamerayla Say</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setAutoCountModal({ open: true, tab: "rapid" })}
                      className="h-11 px-2 rounded-xl border border-[#1e4b75]/30 bg-[#eef5fc] hover:bg-[#e0eefb] text-[#1e4b75] text-xs font-bold flex flex-col items-center justify-center gap-0.5 active:scale-95 transition-all cursor-pointer"
                    >
                      <ScanBarcode className="w-4 h-4" />
                      <span className="text-[11px] leading-tight">Seri Barkod +1</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleVoiceStockInput}
                      className={`h-11 px-2 rounded-xl border text-xs font-bold flex flex-col items-center justify-center gap-0.5 active:scale-95 transition-all cursor-pointer ${
                        isVoiceListening
                          ? "bg-red-600 border-red-600 text-white animate-pulse"
                          : "border-slate-300 bg-white hover:bg-slate-50 text-slate-800"
                      }`}
                    >
                      <Mic className="w-4 h-4" />
                      <span className="text-[11px] leading-tight">
                        {isVoiceListening ? "Dinliyor..." : "Sesle Söyle"}
                      </span>
                    </button>
                  </div>
                </div>

                {/* Optional Critical Stock Threshold */}
                <div className="pt-2 border-t border-slate-100">
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Kritik Stok Uyarı Eşiği (isteğe bağlı)
                  </label>
                  <input
                    type="number"
                    inputMode="numeric"
                    min={0}
                    value={draft.minStok}
                    onChange={(e) => setDraft((prev) => ({ ...prev, minStok: e.target.value }))}
                    placeholder="Örn: 5 (bu adedin altına düşünce Harita'da uyarır)"
                    className="w-full h-11 px-3.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#1e4b75]"
                  />
                </div>
              </div>
            )}

            {/* STEP 4: KATEGORİ & ÜRÜN GRUBU */}
            {step === 4 && (
              <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-4 flex flex-col gap-4">
                <h1 className="text-lg font-bold text-[#1e4b75]">{t("step4Title")}</h1>

                <div className="flex flex-col gap-2">
                  <label className="text-xs font-semibold text-slate-600">{t("category")}</label>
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
                              ? "bg-[#1e4b75] border-[#1e4b75] text-white shadow-xs"
                              : "bg-white border-slate-300 text-slate-800 hover:bg-slate-50"
                          }`}
                        >
                          {cat.ad}
                        </button>
                      );
                    })}

                    <button
                      type="button"
                      onClick={handleAddCategory}
                      className="px-4 py-2 rounded-full border border-dashed border-slate-400 bg-white hover:bg-slate-50 text-[#1e4b75] text-sm font-medium inline-flex items-center gap-1 active:scale-95 transition-all cursor-pointer"
                    >
                      <Plus className="w-4 h-4" /> {t("newCategory")}
                    </button>
                  </div>
                </div>

                <div className="flex flex-col gap-2 pt-1">
                  <label className="text-xs font-semibold text-slate-600">{t("productGroup")}</label>
                  {!selectedCategoryObj ? (
                    <p className="text-sm text-slate-400">{t("selectCategoryFirst")}</p>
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
                                ? "bg-emerald-600 border-emerald-600 text-white"
                                : "bg-white border-slate-300 text-slate-800 hover:bg-slate-50"
                            }`}
                          >
                            {grp}
                          </button>
                        );
                      })}
                      <button
                        type="button"
                        onClick={() => handleAddGroupToCategory(selectedCategoryObj.id)}
                        className="px-3.5 py-1.5 rounded-full border border-dashed border-slate-400 bg-white hover:bg-slate-50 text-[#1e4b75] text-sm font-medium inline-flex items-center gap-1 active:scale-95 transition-all cursor-pointer"
                      >
                        <Plus className="w-4 h-4" /> {t("newGroup")}
                      </button>
                    </div>
                  )}
                </div>

                {/* Depo / Reyon / Raf Konum Seçici (2D/3D Haritaya Bağlı) */}
                <div className="flex flex-col gap-2.5 pt-3 border-t border-slate-100">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-[#1e4b75] inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" />
                      Depo / Reyon Konumu (2D/3D Harita)
                    </label>
                    {draftLocation && (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-bold">
                        {formatLocationLabel(draftLocation)}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {storageZones.map((zone) => {
                      const selected = draft.konumZoneId === zone.id;
                      return (
                        <button
                          key={zone.id}
                          type="button"
                          onClick={() =>
                            setDraft((prev) => ({
                              ...prev,
                              konumZoneId: selected ? "" : zone.id,
                              konumRafNo: 1,
                              konumBolmeNo: 1,
                            }))
                          }
                          style={
                            selected
                              ? { backgroundColor: zone.renk, borderColor: zone.renk }
                              : undefined
                          }
                          className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition-all active:scale-95 cursor-pointer ${
                            selected
                              ? "text-white shadow-xs"
                              : "bg-white border-slate-300 text-slate-800 hover:bg-slate-50"
                          }`}
                        >
                          <span className="font-mono mr-1">{zone.kod}</span>
                          <span className="font-medium opacity-90">{zone.ad}</span>
                        </button>
                      );
                    })}
                  </div>

                  {selectedZoneObj && (
                    <div className="grid grid-cols-2 gap-2.5 bg-slate-50 border border-slate-200 rounded-xl p-2.5">
                      <div>
                        <span className="block text-[11px] font-semibold text-slate-600 mb-1.5">
                          Raf / Kat (1–{selectedZoneObj.rafSayisi})
                        </span>
                        <div className="flex flex-wrap gap-1">
                          {Array.from({ length: selectedZoneObj.rafSayisi }, (_, i) => i + 1).map(
                            (rNo) => (
                              <button
                                key={rNo}
                                type="button"
                                onClick={() =>
                                  setDraft((prev) => ({ ...prev, konumRafNo: rNo }))
                                }
                                className={`w-8 h-8 rounded-lg text-xs font-bold border cursor-pointer ${
                                  draft.konumRafNo === rNo
                                    ? "bg-[#1e4b75] border-[#1e4b75] text-white"
                                    : "bg-white border-slate-300 text-slate-700"
                                }`}
                              >
                                {rNo}
                              </button>
                            )
                          )}
                        </div>
                      </div>

                      <div>
                        <span className="block text-[11px] font-semibold text-slate-600 mb-1.5">
                          Bölme / Göz (1–{selectedZoneObj.bolmeSayisi})
                        </span>
                        <div className="flex flex-wrap gap-1">
                          {Array.from({ length: selectedZoneObj.bolmeSayisi }, (_, i) => i + 1).map(
                            (bNo) => (
                              <button
                                key={bNo}
                                type="button"
                                onClick={() =>
                                  setDraft((prev) => ({ ...prev, konumBolmeNo: bNo }))
                                }
                                className={`w-8 h-8 rounded-lg text-xs font-bold border cursor-pointer ${
                                  draft.konumBolmeNo === bNo
                                    ? "bg-emerald-600 border-emerald-600 text-white"
                                    : "bg-white border-slate-300 text-slate-700"
                                }`}
                              >
                                {bNo}
                              </button>
                            )
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* STEP 5: FİYATLAR */}
            {step === 5 && (
              <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-4 flex flex-col gap-3.5">
                <h1 className="text-lg font-bold text-[#1e4b75]">{t("step5Title")}</h1>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    {t("buyPrice")}
                  </label>
                  <input
                    type="text"
                    inputMode="decimal"
                    value={draft.alisFiyati}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, alisFiyati: e.target.value }))
                    }
                    placeholder="0,00"
                    className="w-full h-12 px-3.5 rounded-xl border border-slate-300 bg-white text-base text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#1e4b75] focus:ring-2 focus:ring-[#1e4b75]/15"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    {t("sellPrice")}
                  </label>
                  <input
                    type="text"
                    inputMode="decimal"
                    value={draft.satisFiyati}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, satisFiyati: e.target.value }))
                    }
                    placeholder="0,00"
                    className="w-full h-12 px-3.5 rounded-xl border border-slate-300 bg-white text-base text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#1e4b75] focus:ring-2 focus:ring-[#1e4b75]/15"
                  />
                </div>

                {(() => {
                  const buy = parsePrice(draft.alisFiyati);
                  const sell = parsePrice(draft.satisFiyati);
                  if (buy !== null && sell !== null && buy > 0) {
                    const profit = sell - buy;
                    const pct = Math.round((profit / buy) * 100);
                    return (
                      <div className="rounded-xl bg-[#f1f5f9] px-3 py-2 text-xs text-slate-700 flex items-center justify-between">
                        <span>{t("estimatedProfit")}:</span>
                        <strong className={profit >= 0 ? "text-emerald-700" : "text-red-600"}>
                          {formatPrice(profit)} (%{pct})
                        </strong>
                      </div>
                    );
                  }
                  return <div className="h-3 rounded-full bg-slate-100" />;
                })()}
              </div>
            )}

            {/* STEP 6: SON KONTROL */}
            {step === 6 && (
              <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-4 flex flex-col gap-3">
                <h1 className="text-lg font-bold text-[#1e4b75]">{t("step6Title")}</h1>

                {draft.editingId !== null && (
                  <div className="rounded-xl bg-[#fef7e0] border border-[#f5dfa0] px-3.5 py-2.5 flex items-center justify-between gap-2 text-sm text-amber-900">
                    <span>{t("editingRowNotice", { id: draft.editingId })}</span>
                    <button
                      type="button"
                      onClick={handleCancelEdit}
                      className="px-3 py-1 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold cursor-pointer"
                    >
                      {t("cancel")}
                    </button>
                  </div>
                )}

                <p className="text-xs text-slate-500">{t("tapToEdit")}</p>

                <div className="divide-y divide-slate-100">
                  {[
                    {
                      label: t("barcodeLabel"),
                      value: draft.barkod
                        ? `${draft.barkod}${draft.barkodTipi === "sistem" ? " (sistem)" : ""}`
                        : t("systemWillAssignSave"),
                      isEmpty: !draft.barkod,
                      targetStep: 1 as WizardStep,
                    },
                    {
                      label: t("brand"),
                      value: draft.marka || t("empty"),
                      isEmpty: !draft.marka,
                      targetStep: 2 as WizardStep,
                    },
                    {
                      label: t("productName"),
                      value: draft.urunAdi || t("empty"),
                      isEmpty: !draft.urunAdi,
                      targetStep: 2 as WizardStep,
                    },
                    {
                      label: t("sizeSpec"),
                      value: draft.olcu || t("empty"),
                      isEmpty: !draft.olcu,
                      targetStep: 2 as WizardStep,
                    },
                    {
                      label: t("stock"),
                      value: String(draft.stok),
                      isEmpty: false,
                      targetStep: 3 as WizardStep,
                    },
                    {
                      label: t("category"),
                      value: draft.kategori || t("empty"),
                      isEmpty: !draft.kategori,
                      targetStep: 4 as WizardStep,
                    },
                    {
                      label: t("productGroup"),
                      value: draft.urunGrubu || t("empty"),
                      isEmpty: !draft.urunGrubu,
                      targetStep: 4 as WizardStep,
                    },
                    {
                      label: "Konum",
                      value: draftLocation ? formatLocationLabel(draftLocation) : t("empty"),
                      isEmpty: !draftLocation,
                      targetStep: 4 as WizardStep,
                    },
                    {
                      label: "Kritik Stok",
                      value: draft.minStok.trim() ? `${draft.minStok} adet` : t("empty"),
                      isEmpty: !draft.minStok.trim(),
                      targetStep: 3 as WizardStep,
                    },
                    {
                      label: t("buyPrice"),
                      value:
                        parsePrice(draft.alisFiyati) !== null
                          ? formatPrice(parsePrice(draft.alisFiyati))
                          : t("empty"),
                      isEmpty: parsePrice(draft.alisFiyati) === null,
                      targetStep: 5 as WizardStep,
                    },
                    {
                      label: t("sellPrice"),
                      value:
                        parsePrice(draft.satisFiyati) !== null
                          ? formatPrice(parsePrice(draft.satisFiyati))
                          : t("empty"),
                      isEmpty: parsePrice(draft.satisFiyati) === null,
                      targetStep: 5 as WizardStep,
                    },
                    {
                      label: t("photo"),
                      value: draft.fotograf ? t("photoAdded") : t("empty"),
                      isEmpty: !draft.fotograf,
                      targetStep: 2 as WizardStep,
                    },
                  ].map((row) => (
                    <button
                      key={row.label}
                      type="button"
                      onClick={() => setStep(row.targetStep)}
                      className="w-full py-2.5 flex items-center justify-between gap-3 text-left hover:bg-slate-50 rounded-lg px-1 transition-colors cursor-pointer"
                    >
                      <span className="text-xs font-medium text-slate-500 w-24 shrink-0">
                        {row.label}
                      </span>
                      <span
                        className={`flex-1 text-sm leading-snug ${
                          row.isEmpty ? "italic text-slate-400" : "text-slate-900 font-medium"
                        }`}
                      >
                        {row.value}
                      </span>
                      <Pencil className="w-4 h-4 text-amber-500 shrink-0" />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: 2D / 3D DEPO & REYON HARİTASI + STOK KONTROL */}
        {activeTab === "harita" && (
          activeTenant.limitler.depoHaritasi === false ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 text-center flex flex-col items-center gap-3 my-4">
              <div className="w-12 h-12 rounded-2xl bg-[#eef5fc] text-[#1e4b75] flex items-center justify-center">
                <MapPin className="w-6 h-6" />
              </div>
              <h2 className="font-bold text-base text-slate-900">
                2D / 3D Depo & Reyon Haritası
              </h2>
              <p className="text-xs text-slate-600 max-w-xs leading-relaxed">
                Görsel reyon/raf haritası, nokta atışı ürün bulucu ve stok hareket geçmişi
                Profesyonel ve Kurumsal paketlerde aktiftir.
              </p>
            </div>
          ) : (
            <WarehouseMapTab
              zones={storageZones}
              records={records}
              movements={movements}
              isAdmin={activeUser.rol === "Yönetici"}
              isDemoMode={isDemoMode}
              highlightProductId={highlightProductId}
              onClearHighlight={() => setHighlightProductId(null)}
              onDemoBlocked={(reason) => setDemoPromptReason(reason)}
              onAddZone={handleAddZone}
              onUpdateZone={handleUpdateZone}
              onDeleteZone={handleDeleteZone}
              onApplyPreset={handleApplyZonePreset}
              onQuickAdjustStock={handleQuickAdjustStock}
              onEditRecord={handleEditRecord}
            />
          )
        )}

        {/* TAB 3: KAYITLAR */}
        {activeTab === "kayitlar" && (
          <RecordsTab
            records={records}
            isDemoMode={isDemoMode}
            onDemoBlocked={(reason) => setDemoPromptReason(reason)}
            onExportExcel={handleExportExcel}
            onImportExcel={handleImportExcel}
            onPrintLabels={handlePrintLabels}
            onEditRecord={handleEditRecord}
            onDeleteRecord={handleDeleteRecord}
            onLocateProduct={handleLocateProduct}
            onQuickAdjustStock={handleQuickAdjustStock}
            lastExcelSummary={
              lastExcelExport
                ? {
                    fileName: lastExcelExport.fileName,
                    count: lastExcelExport.count,
                    createdAt: lastExcelExport.createdAt,
                  }
                : null
            }
            onReviewLastExport={handleReviewLastExport}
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
            isDemoMode={isDemoMode}
            onDemoBlocked={(reason) => setDemoPromptReason(reason)}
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
            onDeleteCategory={handleDeleteCategory}
            onAddGroup={handleAddGroupToCategory}
            onRenameGroup={handleRenameGroup}
            onDeleteGroup={handleDeleteGroup}
          />
        )}
      </main>

      {/* FIXED WIZARD ACTION BAR */}
      {activeTab === "giris" && (
        <div className="fixed bottom-[62px] left-0 right-0 z-20 bg-[#eff3f7]/95 backdrop-blur-sm border-t border-slate-200/80 px-3 py-2.5 no-print">
          <div className="max-w-xl mx-auto flex items-center gap-2">
            <button
              type="button"
              onClick={goPrevStep}
              disabled={step === 1}
              className="h-12 px-4 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-sm font-bold inline-flex items-center justify-center gap-1 active:scale-95 transition-all cursor-pointer disabled:opacity-40"
            >
              <ChevronLeft className="w-4 h-4" />
              {t("back")}
            </button>

            {step < 6 ? (
              <>
                <button
                  type="button"
                  onClick={goNextStep}
                  className="h-12 px-4 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-sm font-bold inline-flex items-center justify-center gap-1 active:scale-95 transition-all cursor-pointer"
                >
                  {t("skip")}
                  <FastForward className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={goNextStep}
                  className="flex-1 h-12 rounded-xl bg-[#1e4b75] hover:bg-[#173c5e] text-white text-sm font-bold inline-flex items-center justify-center gap-1.5 active:scale-[0.99] transition-all cursor-pointer shadow-xs"
                >
                  {t("next")}
                  <ChevronRight className="w-4 h-4" />
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => {
                  if (draft.editingId !== null) {
                    setEditConfirmOpen(true);
                  } else {
                    void handleSaveRecord();
                  }
                }}
                disabled={isSavingRecord}
                className="flex-1 h-12 rounded-xl bg-[#1f8f45] hover:bg-[#187638] text-white text-sm font-bold inline-flex items-center justify-center gap-2 active:scale-[0.99] transition-all cursor-pointer shadow-xs disabled:opacity-60"
              >
                {isSavingRecord ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Check className="w-5 h-5 stroke-[2.5]" />
                )}
                {t("save")}
              </button>
            )}
          </div>
        </div>
      )}

      {/* BOTTOM FIXED 4-TAB NAVIGATION BAR */}
      <footer className="fixed bottom-0 left-0 right-0 z-30 bg-white border-t border-slate-200 safe-bottom no-print">
        <div className="max-w-xl mx-auto grid grid-cols-4 h-[62px]">
          <button
            type="button"
            onClick={() => setActiveTab("giris")}
            className={`flex flex-col items-center justify-center gap-0.5 text-xs font-semibold transition-colors cursor-pointer ${
              activeTab === "giris"
                ? "bg-[#e8f0f8] text-[#1e4b75]"
                : "text-slate-500 hover:bg-slate-50"
            }`}
          >
            <Camera className="w-5 h-5" />
            <span>{t("tabEntry")}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("harita")}
            className={`flex flex-col items-center justify-center gap-0.5 text-xs font-semibold transition-colors cursor-pointer ${
              activeTab === "harita"
                ? "bg-[#e8f0f8] text-[#1e4b75]"
                : "text-slate-500 hover:bg-slate-50"
            }`}
          >
            <MapPin className="w-5 h-5" />
            <span>Harita</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("kayitlar")}
            className={`flex flex-col items-center justify-center gap-0.5 text-xs font-semibold transition-colors cursor-pointer ${
              activeTab === "kayitlar"
                ? "bg-[#e8f0f8] text-[#1e4b75]"
                : "text-slate-500 hover:bg-slate-50"
            }`}
          >
            <ClipboardList className="w-5 h-5" />
            <span>{t("tabRecords")}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("sistem")}
            className={`flex flex-col items-center justify-center gap-0.5 text-xs font-semibold transition-colors cursor-pointer ${
              activeTab === "sistem"
                ? "bg-[#e8f0f8] text-[#1e4b75]"
                : "text-slate-500 hover:bg-slate-50"
            }`}
          >
            <Settings className="w-5 h-5" />
            <span>{t("tabSystem")}</span>
          </button>
        </div>
      </footer>
    </div>
  );
}
