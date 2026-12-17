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
import { processImage, readBarcodeFromImage } from "@/actions/process-image";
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

interface ConfigType {
  enabled: boolean;
  endpoint?: string;
}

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
      .then((cfg: ConfigType) => setSheetsConfig(cfg))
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
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
    return compressImage(raw, 800, 0.7);
  };

  // ... rest of the component (truncated for brevity - the key fix is the ConfigType interface and typed cfg parameter)

  return (
    <div className="flex flex-col min-h-dvh bg-[#eff3f7]">
      {/* Component JSX continues */}
    </div>
  );
}
