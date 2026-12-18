"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  LayoutDashboard,
  Building2,
  Package,
  Activity,
  Settings,
  Plus,
  Search,
  Pencil,
  Trash2,
  Download,
  Upload,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  Lock,
  Unlock,
  LogOut,
  Megaphone,
  Wrench,
  Cloud,
  Loader2,
  Tag,
  X,
  Users,
  Sparkles,
  RefreshCw,
} from "lucide-react";

import type { ProductRecord, UserRole } from "@/types/inventory";
import {
  PLAN_PRESETS,
  type PlanTier,
  type SaasDatabase,
  type Tenant,
  type TenantStatus,
} from "@/types/saas";
import {
  SAAS_DB_KEY,
  createNewTenant,
  deleteTenantIsolatedDb,
  getTenantDbKey,
  loadSaasDb,
  makeGlobalLog,
  saveSaasDb,
} from "@/lib/saas-store";
import {
  exportToExcel,
  formatDateTime,
  formatPrice,
  formatTime,
  generateEAN13,
  parsePrice,
} from "@/lib/barcode-utils";
import { syncAllToSheets } from "@/actions/save-to-sheets";
import { LabelPrintModal } from "@/components/LabelPrintModal";
import { DashboardSkeleton, EmptyState } from "@/components/StateVisualizer";

type AdminTab = "overview" | "tenants" | "inventory" | "logs" | "settings";

interface EditProductModalState {
  tenantId: string;
  record: ProductRecord | null; // null = create new
}

export default function SuperAdminPage() {
  const [mounted, setMounted] = useState(false);
  const [db, setDb] = useState<SaasDatabase | null>(null);
  const [authenticated, setAuthenticated] = useState(false);
  const [pinInput, setPinInput] = useState("");
  const [pinError, setPinError] = useState("");

  const [tab, setTab] = useState<AdminTab>("overview");
  const [toast, setToast] = useState<{ text: string; type: "success" | "error" | "info" } | null>(
    null
  );

  // Tenants management state
  const [tenantSearch, setTenantSearch] = useState("");
  const [selectedTenantId, setSelectedTenantId] = useState<string | null>(null);
  const [createTenantOpen, setCreateTenantOpen] = useState(false);
  const [newTenantForm, setNewTenantForm] = useState({
    ad: "",
    sektor: "Hırdavat & Elektrik",
    yetkiliAdi: "",
    telefon: "",
    eposta: "",
    plan: "Profesyonel" as PlanTier,
    adminPin: "1234",
  });
  const [syncingTenantId, setSyncingTenantId] = useState<string | null>(null);

  // Global Inventory state
  const [invTenantFilter, setInvTenantFilter] = useState<string>("all");
  const [invSearch, setInvSearch] = useState("");
  const [editProductModal, setEditProductModal] = useState<EditProductModalState | null>(null);
  const [productForm, setProductForm] = useState({
    barkod: "",
    marka: "",
    urunAdi: "",
    olcu: "",
    stok: "1",
    kategori: "",
    urunGrubu: "",
    alisFiyati: "",
    satisFiyati: "",
  });
  const [printRecords, setPrintRecords] = useState<ProductRecord[]>([]);

  // Global Logs filter
  const [logTenantFilter, setLogTenantFilter] = useState<string>("all");

  // Platform settings inputs
  const [announcementInput, setAnnouncementInput] = useState("");
  const [newAdminPin, setNewAdminPin] = useState("");
  const backupInputRef = useRef<HTMLInputElement | null>(null);

  const showToast = (text: string, type: "success" | "error" | "info" = "success") => {
    setToast({ text, type });
    setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev));
    }, 3200);
  };

  useEffect(() => {
    const loaded = loadSaasDb();
    setDb(loaded);
    setAnnouncementInput(loaded.globalAnnouncement || "");
    if (typeof window !== "undefined") {
      if (window.sessionStorage.getItem("stoknet_sa_auth") === "1") {
        setAuthenticated(true);
      }
    }
    setMounted(true);

    const onStorage = (e: StorageEvent) => {
      if (e.key === SAAS_DB_KEY) {
        const refreshed = loadSaasDb();
        setDb(refreshed);
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const commitDb = (
    updater: (prev: SaasDatabase) => SaasDatabase,
    logEntry?: { tenantId: string; tenantAd: string; islem: string; detay: string; hedefId?: number }
  ) => {
    setDb((prev) => {
      if (!prev) return prev;
      let next = updater(prev);
      if (logEntry) {
        next = {
          ...next,
          globalAuditLogs: [
            makeGlobalLog(
              logEntry.tenantId,
              logEntry.tenantAd,
              "Süper Admin",
              logEntry.islem,
              logEntry.detay,
              logEntry.hedefId
            ),
            ...next.globalAuditLogs,
          ].slice(0, 250),
        };
      }
      saveSaasDb(next);
      return next;
    });
  };

  const handlePinLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!db) return;
    if (pinInput.trim() === db.superAdminPin) {
      setAuthenticated(true);
      setPinError("");
      setPinInput("");
      try {
        window.sessionStorage.setItem("stoknet_sa_auth", "1");
      } catch {}
    } else {
      setPinError("Hatalı Süper Admin PIN kodu.");
    }
  };

  const handleLogout = () => {
    setAuthenticated(false);
    try {
      window.sessionStorage.removeItem("stoknet_sa_auth");
    } catch {}
  };

  // KPI calculations
  const stats = useMemo(() => {
    if (!db) {
      return {
        totalTenants: 0,
        activeTenants: 0,
        trialTenants: 0,
        suspendedTenants: 0,
        totalProducts: 0,
        totalStockUnits: 0,
        totalValue: 0,
        totalOcr: 0,
        totalUsers: 0,
      };
    }
    let totalProducts = 0;
    let totalStockUnits = 0;
    let totalValue = 0;
    let totalOcr = 0;
    let totalUsers = 0;

    for (const t of db.tenants) {
      totalProducts += t.records.length;
      totalOcr += t.aylikOcrKullanim || 0;
      totalUsers += t.users.length;
      for (const r of t.records) {
        totalStockUnits += r.stok || 0;
        const unitPrice = r.satisFiyati ?? r.alisFiyati ?? 0;
        totalValue += (r.stok || 0) * unitPrice;
      }
    }

    return {
      totalTenants: db.tenants.length,
      activeTenants: db.tenants.filter((t) => t.durum === "Aktif").length,
      trialTenants: db.tenants.filter((t) => t.durum === "Deneme").length,
      suspendedTenants: db.tenants.filter((t) => t.durum === "Askıda").length,
      totalProducts,
      totalStockUnits,
      totalValue,
      totalOcr,
      totalUsers,
    };
  }, [db]);

  const selectedTenant = useMemo(
    () => db?.tenants.find((t) => t.id === selectedTenantId) || null,
    [db, selectedTenantId]
  );

  // Filtered global inventory list
  const globalInventory = useMemo(() => {
    if (!db) return [];
    const q = invSearch.trim().toLocaleLowerCase("tr-TR");
    const rows: Array<{ tenant: Tenant; record: ProductRecord }> = [];

    for (const tenant of db.tenants) {
      if (invTenantFilter !== "all" && tenant.id !== invTenantFilter) continue;
      for (const record of tenant.records) {
        if (q) {
          const hay = `${tenant.ad} ${record.id} ${record.barkod} ${record.marka} ${record.urunAdi} ${record.olcu} ${record.kategori}`.toLocaleLowerCase(
            "tr-TR"
          );
          if (!hay.includes(q)) continue;
        }
        rows.push({ tenant, record });
      }
    }
    return rows.sort((a, b) => b.record.olusturmaTarihi.localeCompare(a.record.olusturmaTarihi));
  }, [db, invTenantFilter, invSearch]);

  // Tenant CRUD handlers
  const handleCreateTenantSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTenantForm.ad.trim()) {
      showToast("Firma adı zorunludur.", "error");
      return;
    }
    const created = createNewTenant(newTenantForm);
    commitDb(
      (prev) => ({ ...prev, tenants: [created, ...prev.tenants] }),
      {
        tenantId: created.id,
        tenantAd: created.ad,
        islem: "firma_olustur",
        detay: `Plan: ${created.plan}, Yetkili: ${created.yetkiliAdi}`,
      }
    );
    setCreateTenantOpen(false);
    setSelectedTenantId(created.id);
    setNewTenantForm({
      ad: "",
      sektor: "Hırdavat & Elektrik",
      yetkiliAdi: "",
      telefon: "",
      eposta: "",
      plan: "Profesyonel",
      adminPin: "1234",
    });
    showToast(`Yeni firma oluşturuldu: ${created.ad}`, "success");
  };

  const updateTenantField = (tenantId: string, updater: (t: Tenant) => Tenant, logDetail?: string) => {
    const target = db?.tenants.find((t) => t.id === tenantId);
    commitDb(
      (prev) => ({
        ...prev,
        tenants: prev.tenants.map((t) => (t.id === tenantId ? updater(t) : t)),
      }),
      logDetail && target
        ? { tenantId, tenantAd: target.ad, islem: "super_admin", detay: logDetail }
        : undefined
    );
  };

  const handleToggleTenantSuspend = (tenant: Tenant) => {
    const nextStatus: TenantStatus = tenant.durum === "Askıda" ? "Aktif" : "Askıda";
    updateTenantField(
      tenant.id,
      (t) => ({ ...t, durum: nextStatus }),
      `Durum değiştirildi: ${tenant.durum} -> ${nextStatus}`
    );
    showToast(`${tenant.ad}: ${nextStatus}`, nextStatus === "Askıda" ? "error" : "success");
  };

  const handleChangeTenantPlan = (tenant: Tenant, plan: PlanTier) => {
    updateTenantField(
      tenant.id,
      (t) => ({
        ...t,
        plan,
        limitler: { ...PLAN_PRESETS[plan] },
      }),
      `Plan güncellendi: ${plan}`
    );
    showToast(`${tenant.ad} planı "${plan}" yapıldı.`, "success");
  };

  const handleDeleteTenant = (tenant: Tenant) => {
    if (!db || db.tenants.length <= 1) {
      showToast("Sistemde en az 1 firma kalmalıdır.", "error");
      return;
    }
    const ok = window.confirm(
      `"${tenant.ad}" firması ve tüm ${tenant.records.length} ürün kaydı kalıcı olarak silinsin mi?`
    );
    if (!ok) return;
    deleteTenantIsolatedDb(tenant.id);
    commitDb(
      (prev) => ({
        ...prev,
        tenants: prev.tenants.filter((t) => t.id !== tenant.id),
      }),
      {
        tenantId: tenant.id,
        tenantAd: tenant.ad,
        islem: "firma_sil",
        detay: `${tenant.records.length} ürün ve izole DB silindi`,
      }
    );
    if (selectedTenantId === tenant.id) setSelectedTenantId(null);
    showToast(`Firma silindi: ${tenant.ad}`, "info");
  };

  const handleSyncTenantSheets = async (tenant: Tenant) => {
    setSyncingTenantId(tenant.id);
    try {
      const res = await syncAllToSheets(
        tenant.records,
        tenant.settings.googleSheetId,
        tenant.settings.googleSheetSayfa
      );
      if (res.success) {
        updateTenantField(
          tenant.id,
          (t) => ({
            ...t,
            settings: { ...t.settings, sonSheetsSenkron: formatTime() },
          }),
          `Google E-Tablo senkronlandı (${tenant.records.length} kayıt)`
        );
        showToast(res.message || "Google E-Tablo senkronize edildi!", "success");
      } else {
        showToast(res.error || "Google E-Tablo senkronu başarısız.", "error");
      }
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "Senkron hatası.", "error");
    } finally {
      setSyncingTenantId(null);
    }
  };

  // Global Inventory Add / Edit / Delete
  const openEditProductModal = (tenantId: string, record: ProductRecord | null) => {
    setEditProductModal({ tenantId, record });
    if (record) {
      setProductForm({
        barkod: record.barkod,
        marka: record.marka,
        urunAdi: record.urunAdi,
        olcu: record.olcu,
        stok: String(record.stok),
        kategori: record.kategori,
        urunGrubu: record.urunGrubu,
        alisFiyati: record.alisFiyati !== null ? String(record.alisFiyati) : "",
        satisFiyati: record.satisFiyati !== null ? String(record.satisFiyati) : "",
      });
    } else {
      setProductForm({
        barkod: "",
        marka: "",
        urunAdi: "",
        olcu: "",
        stok: "1",
        kategori: "",
        urunGrubu: "",
        alisFiyati: "",
        satisFiyati: "",
      });
    }
  };

  const handleSaveGlobalProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editProductModal || !db) return;
    const tenant = db.tenants.find((t) => t.id === editProductModal.tenantId);
    if (!tenant) return;

    const isEditing = Boolean(editProductModal.record);
    const nextId =
      tenant.records.length > 0 ? Math.max(...tenant.records.map((r) => r.id)) + 1 : 1;
    const targetId = editProductModal.record ? editProductModal.record.id : nextId;

    const barkod =
      productForm.barkod.trim() ||
      generateEAN13(tenant.settings.barkodOneki || "290", targetId + 300);

    const updatedRecord: ProductRecord = {
      id: targetId,
      barkod,
      barkodTipi: productForm.barkod.trim()
        ? editProductModal.record?.barkodTipi || "okunan"
        : "sistem",
      marka: productForm.marka.trim() || "Markasız",
      urunAdi: productForm.urunAdi.trim(),
      olcu: productForm.olcu.trim(),
      stok: Math.max(0, parseInt(productForm.stok, 10) || 0),
      kategori: productForm.kategori.trim(),
      urunGrubu: productForm.urunGrubu.trim(),
      alisFiyati: parsePrice(productForm.alisFiyati),
      satisFiyati: parsePrice(productForm.satisFiyati),
      fotograf: editProductModal.record?.fotograf,
      kullanici: editProductModal.record?.kullanici || "Süper Admin",
      olusturmaTarihi: editProductModal.record?.olusturmaTarihi || formatDateTime(),
      guncellemeTarihi: isEditing ? formatDateTime() : undefined,
    };

    updateTenantField(
      tenant.id,
      (t) => ({
        ...t,
        records: isEditing
          ? t.records.map((r) => (r.id === targetId ? updatedRecord : r))
          : [...t.records, updatedRecord],
      }),
      isEditing
        ? `Ürün #${targetId} düzenlendi (${updatedRecord.marka} ${updatedRecord.urunAdi}, Stok: ${updatedRecord.stok})`
        : `Yeni ürün #${targetId} eklendi (${updatedRecord.marka} ${updatedRecord.urunAdi})`
    );

    setEditProductModal(null);
    showToast(
      isEditing ? `Ürün #${targetId} güncellendi.` : `Ürün #${targetId} eklendi.`,
      "success"
    );
  };

  const handleDeleteGlobalProduct = (tenant: Tenant, record: ProductRecord) => {
    const ok = window.confirm(
      `${tenant.ad} → #${record.id} (${record.marka} ${record.urunAdi}) silinsin mi?`
    );
    if (!ok) return;
    updateTenantField(
      tenant.id,
      (t) => ({ ...t, records: t.records.filter((r) => r.id !== record.id) }),
      `Ürün #${record.id} silindi (${record.marka} ${record.urunAdi})`
    );
    showToast(`#${record.id} silindi.`, "info");
  };

  // Backup Export / Import
  const handleDownloadBackup = () => {
    if (!db) return;
    const blob = new Blob([JSON.stringify(db, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `stoknet-saas-yedek-${formatDateTime().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("Tam SaaS yedeği indirildi.", "success");
  };

  const handleRestoreBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result as string) as SaasDatabase;
        if (!parsed || !Array.isArray(parsed.tenants)) {
          throw new Error("Geçersiz yedek dosyası.");
        }
        saveSaasDb(parsed);
        setDb(parsed);
        setAnnouncementInput(parsed.globalAnnouncement || "");
        showToast(`Yedek geri yüklendi (${parsed.tenants.length} firma).`, "success");
      } catch {
        showToast("Yedek dosyası okunamadı veya bozuk.", "error");
      }
    };
    reader.readAsText(file);
  };

  if (!mounted || !db) {
    return (
      <main className="min-h-dvh bg-[var(--background)] flex items-center justify-center">
        <DashboardSkeleton />
      </main>
    );
  }

  // PIN Login Gate
  if (!authenticated) {
    return (
      <main className="min-h-dvh bg-[var(--background)] flex items-center justify-center p-4">
        <div className="w-full max-w-sm bg-[var(--surface)] rounded-2xl border border-white/[0.08] shadow-xl overflow-hidden">
          <div className="bg-[var(--accent)] text-white p-5 flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-white/15 border border-white/25 flex items-center justify-center text-white">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h1 className="font-bold text-base">StokNet SaaS</h1>
              <p className="text-xs text-white/80">Süper Admin Kontrol Paneli</p>
            </div>
          </div>

          <form onSubmit={handlePinLogin} className="p-5 flex flex-col gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-[var(--muted)] mb-1">
                Süper Admin PIN Kodu
              </label>
              <input
                type="password"
                inputMode="numeric"
                autoFocus
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                placeholder="••••"
                className="w-full h-12 px-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-center text-xl tracking-[0.4em] font-mono text-white focus:outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/20"
              />
              <p className="text-[11px] text-[var(--muted)] mt-1.5 text-center">
                Varsayılan PIN: <strong className="font-mono text-[var(--muted)]">9999</strong>
              </p>
            </div>

            {pinError && (
              <div className="text-xs text-[#FF453A] bg-[#FF453A]/15 border border-[#FF453A]/30 rounded-xl px-3 py-2 text-center font-medium">
                {pinError}
              </div>
            )}

            <button
              type="submit"
              className="w-full h-12 rounded-xl bg-[var(--accent)] hover:bg-[#0A84FF]/85 text-white font-bold text-sm active:scale-[0.99] transition-all cursor-pointer"
            >
              Giriş Yap
            </button>

            <Link
              href="/"
              className="w-full h-10 rounded-xl border border-[var(--border)] bg-[var(--surface)] hover:bg-white/[0.06] text-white/80 text-xs font-semibold flex items-center justify-center gap-1.5"
            >
              Müşteri Uygulamasına Dön
            </Link>
          </form>
        </div>
      </main>
    );
  }

  return (
    <div className="min-h-dvh bg-[var(--background)] text-white flex flex-col">
      {/* Hidden Backup Restore Input */}
      <input
        ref={backupInputRef}
        type="file"
        accept="application/json"
        className="hidden"
        onChange={handleRestoreBackup}
      />

      {/* Toast */}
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
          <span>{toast.text}</span>
        </div>
      )}

      {/* Label Print Modal */}
      <LabelPrintModal records={printRecords} onClose={() => setPrintRecords([])} />

      {/* Top Super Admin Header */}
      <header className="sticky top-0 z-30 bg-[var(--accent)] text-white shadow-sm no-print">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-white/15 border border-white/25 flex items-center justify-center text-white shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="font-bold text-sm sm:text-base leading-tight truncate">
                StokNet SaaS · Süper Admin
              </div>
              <div className="text-[11px] text-white/75 flex items-center gap-1.5">
                <span
                  className={`w-2 h-2 rounded-full ${
                    db.maintenanceMode ? "bg-[#FF9F0A]" : "bg-[#30D158]"
                  }`}
                />
                {db.maintenanceMode ? "Bakım Modu Aktif" : "Tüm Sistemler Aktif"}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/12 hover:bg-white/20 border border-white/25 text-xs font-semibold transition-all"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Müşteri Ekranı</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FF453A]/15 hover:bg-[#FF453A]/25 border border-[#FF453A]/30 text-white text-xs font-semibold cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Çıkış</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="bg-[var(--background-alt)] border-t border-white/10">
          <div className="max-w-6xl mx-auto px-3 flex items-center gap-1 overflow-x-auto">
            {[
              { id: "overview" as AdminTab, label: "Genel Bakış", icon: LayoutDashboard },
              { id: "tenants" as AdminTab, label: `Firmalar (${db.tenants.length})`, icon: Building2 },
              { id: "inventory" as AdminTab, label: `Tüm Stoklar (${stats.totalProducts})`, icon: Package },
              { id: "logs" as AdminTab, label: "Canlı Süreç", icon: Activity },
              { id: "settings" as AdminTab, label: "SaaS Ayarları", icon: Settings },
            ].map((item) => {
              const Icon = item.icon;
              const isActive = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`px-3.5 py-2.5 text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 border-b-2 whitespace-nowrap transition-colors cursor-pointer ${
                    isActive
                      ? "border-[var(--accent)] text-white bg-[var(--accent)]/15"
                      : "border-transparent text-white/75 hover:text-white hover:bg-white/5"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-3 sm:px-4 py-4 pb-16 no-print">
        {/* =================================================================
            TAB 1: GENEL BAKIŞ (OVERVIEW)
            ================================================================= */}
        {tab === "overview" && (
          <div className="flex flex-col gap-4">
            {/* KPI Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
              <div className="bg-[var(--surface)] rounded-2xl border border-white/[0.08] p-4 shadow-xs">
                <div className="text-xs font-semibold text-[var(--muted)] flex items-center gap-1.5">
                  <Building2 className="w-4 h-4 text-[var(--accent)]" /> Toplam Firma
                </div>
                <div className="text-2xl font-extrabold text-white mt-1">
                  {stats.totalTenants}
                </div>
                <div className="text-[11px] text-[var(--muted)] mt-1">
                  <span className="text-[#30D158] font-semibold">{stats.activeTenants} Aktif</span> ·{" "}
                  <span className="text-[#FF9F0A] font-semibold">{stats.trialTenants} Deneme</span> ·{" "}
                  <span className="text-[#FF453A] font-semibold">{stats.suspendedTenants} Askıda</span>
                </div>
              </div>

              <div className="bg-[var(--surface)] rounded-2xl border border-white/[0.08] p-4 shadow-xs">
                <div className="text-xs font-semibold text-[var(--muted)] flex items-center gap-1.5">
                  <Package className="w-4 h-4 text-[#30D158]" /> Toplam Ürün Kaydı
                </div>
                <div className="text-2xl font-extrabold text-white mt-1">
                  {stats.totalProducts}
                </div>
                <div className="text-[11px] text-[var(--muted)] mt-1">
                  Toplam Stok Adedi: <strong className="text-white/80">{stats.totalStockUnits}</strong>
                </div>
              </div>

              <div className="bg-[var(--surface)] rounded-2xl border border-white/[0.08] p-4 shadow-xs">
                <div className="text-xs font-semibold text-[var(--muted)] flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-[#FF9F0A]" /> Aylık AI OCR Kullanımı
                </div>
                <div className="text-2xl font-extrabold text-white mt-1">{stats.totalOcr}</div>
                <div className="text-[11px] text-[var(--muted)] mt-1">
                  Toplam Personel: <strong className="text-white/80">{stats.totalUsers}</strong>
                </div>
              </div>

              <div className="bg-[var(--surface)] rounded-2xl border border-white/[0.08] p-4 shadow-xs col-span-2 lg:col-span-3 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-semibold text-[var(--muted)]">
                    Platform Geneli Toplam Envanter Değeri
                  </div>
                  <div className="text-2xl font-extrabold text-[var(--accent)] mt-0.5">
                    {formatPrice(stats.totalValue)}
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const nextMode = !db.maintenanceMode;
                      commitDb(
                        (prev) => ({ ...prev, maintenanceMode: nextMode }),
                        {
                          tenantId: "system",
                          tenantAd: "Sistem",
                          islem: "bakim_modu",
                          detay: nextMode ? "Bakım modu AÇILDI" : "Bakım modu KAPATILDI",
                        }
                      );
                      showToast(
                        nextMode ? "Bakım modu açıldı." : "Bakım modu kapatıldı.",
                        nextMode ? "info" : "success"
                      );
                    }}
                    className={`h-10 px-3.5 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                      db.maintenanceMode
                        ? "bg-[#FF9F0A] border-[#FF9F0A]/50 text-[#0A0A0C]"
                        : "bg-[var(--surface)] border-[var(--border)] text-white/80 hover:bg-white/[0.06]"
                    }`}
                  >
                    <Wrench className="w-4 h-4" />
                    {db.maintenanceMode ? "Bakım Modunu Kapat" : "Bakım Moduna Al"}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setTab("tenants");
                      setCreateTenantOpen(true);
                    }}
                    className="h-10 px-4 rounded-xl bg-[var(--accent)] hover:bg-[#0A84FF]/85 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    Yeni Firma Ekle
                  </button>
                </div>
              </div>
            </div>

            {/* Quick Tenant Summary Table */}
            <div className="bg-[var(--surface)] rounded-2xl border border-white/[0.08] shadow-xs overflow-hidden">
              <div className="px-4 py-3 border-b border-white/[0.06] flex items-center justify-between">
                <h2 className="font-bold text-sm text-white">Firmalar & Canlı Durum</h2>
                <button
                  type="button"
                  onClick={() => setTab("tenants")}
                  className="text-xs font-semibold text-[var(--accent)] hover:underline cursor-pointer"
                >
                  Tümünü Yönet →
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="bg-[var(--background-alt)] text-[var(--muted)] text-xs border-b border-white/[0.08]">
                    <tr>
                      <th className="px-4 py-2.5 font-semibold">Firma</th>
                      <th className="px-3 py-2.5 font-semibold">Plan</th>
                      <th className="px-3 py-2.5 font-semibold">Durum</th>
                      <th className="px-3 py-2.5 font-semibold">Ürün / Limit</th>
                      <th className="px-3 py-2.5 font-semibold">OCR</th>
                      <th className="px-4 py-2.5 font-semibold text-right">İşlem</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06]">
                    {db.tenants.map((t) => (
                      <tr key={t.id} className="hover:bg-white/[0.04]">
                        <td className="px-4 py-3">
                          <div className="font-bold text-white">{t.ad}</div>
                          <div className="text-[11px] text-[var(--muted)]">
                            {t.yetkiliAdi} · {t.sektor}
                          </div>
                        </td>
                        <td className="px-3 py-3">
                          <span className="px-2 py-0.5 rounded-full bg-white/[0.08] text-white/80 text-xs font-semibold">
                            {t.plan}
                          </span>
                        </td>
                        <td className="px-3 py-3">
                          <span
                            className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                              t.durum === "Aktif"
                                ? "bg-[#30D158]/15 text-[#30D158] border border-[#30D158]/30"
                                : t.durum === "Deneme"
                                  ? "bg-[#FF9F0A]/15 text-[#FF9F0A] border border-[#FF9F0A]/30"
                                  : "bg-[#FF453A]/15 text-[#FF453A] border border-[#FF453A]/30"
                            }`}
                          >
                            {t.durum}
                          </span>
                        </td>
                        <td className="px-3 py-3 font-mono text-xs">
                          <strong>{t.records.length}</strong> /{" "}
                          {t.limitler.maksUrun >= 999999 ? "∞" : t.limitler.maksUrun}
                        </td>
                        <td className="px-3 py-3 font-mono text-xs">
                          {t.aylikOcrKullanim} / {t.limitler.ocrHakkiAylik}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedTenantId(t.id);
                                setTab("tenants");
                              }}
                              className="px-2.5 py-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] hover:bg-white/[0.06] text-white/80 text-xs font-semibold cursor-pointer"
                            >
                              Yönet
                            </button>
                            <Link
                              href={`/?tenant=${encodeURIComponent(t.slug)}`}
                              className="px-2.5 py-1 rounded-lg bg-[var(--accent)] hover:bg-[#0A84FF]/85 text-white text-xs font-semibold"
                            >
                              Aç
                            </Link>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* =================================================================
            TAB 2: FİRMALAR (TENANT MANAGEMENT)
            ================================================================= */}
        {tab === "tenants" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Left Column: Tenant List */}
            <div className="lg:col-span-5 flex flex-col gap-3">
              <div className="bg-[var(--surface)] rounded-2xl border border-white/[0.08] p-3 flex items-center gap-2">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-[var(--muted)] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={tenantSearch}
                    onChange={(e) => setTenantSearch(e.target.value)}
                    placeholder="Firma ara..."
                    className="w-full h-10 pl-9 pr-3 rounded-xl border border-[var(--border)] text-sm focus:outline-none focus:border-[var(--accent)]"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setCreateTenantOpen(true)}
                  className="h-10 px-3.5 rounded-xl bg-[var(--accent)] hover:bg-[#0A84FF]/85 text-white text-xs font-bold inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Yeni Firma
                </button>
              </div>

              <div className="flex flex-col gap-2">
                {db.tenants
                  .filter((t) =>
                    `${t.ad} ${t.yetkiliAdi} ${t.sektor}`
                      .toLocaleLowerCase("tr-TR")
                      .includes(tenantSearch.trim().toLocaleLowerCase("tr-TR"))
                  )
                  .map((t) => {
                    const isSelected = selectedTenantId === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setSelectedTenantId(t.id)}
                        className={`w-full text-left p-3.5 rounded-2xl border transition-all cursor-pointer ${
                          isSelected
                            ? "bg-[var(--accent)]/15 border-[var(--accent)] shadow-xs"
                            : "bg-[var(--surface)] border-white/[0.08] hover:border-[var(--border)]"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-sm text-white truncate">{t.ad}</span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                              t.durum === "Aktif"
                                ? "bg-[#30D158]/20 text-[#30D158]"
                                : t.durum === "Deneme"
                                  ? "bg-[#FF9F0A]/20 text-[#FF9F0A]"
                                  : "bg-[#FF453A]/20 text-[#FF453A]"
                            }`}
                          >
                            {t.durum}
                          </span>
                        </div>
                        <div className="text-xs text-[var(--muted)] mt-1">
                          {t.plan} · {t.records.length} ürün · {t.users.length} kullanıcı
                        </div>
                        <div className="text-[11px] text-[var(--muted)] mt-0.5">
                          Bitiş: {t.abonelikBitis}
                        </div>
                      </button>
                    );
                  })}
              </div>
            </div>

            {/* Right Column: Selected Tenant Full Controls */}
            <div className="lg:col-span-7">
              {!selectedTenant ? (
                <EmptyState
                  title="Firma seçilmedi"
                  description="Düzenlemek, limitlerini yönetmek veya Google E-Tablo ayarlarını kontrol etmek için soldan bir firma seçin."
                />
              ) : (
                <div className="bg-[var(--surface)] rounded-2xl border border-white/[0.08] shadow-xs p-4 sm:p-5 flex flex-col gap-5">
                  {/* Tenant Header & Quick Actions */}
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/[0.06] pb-4">
                    <div>
                      <h2 className="text-lg font-bold text-[var(--accent)]">{selectedTenant.ad}</h2>
                      <p className="text-xs text-[var(--muted)] mt-0.5">
                        Firma Kodu:{" "}
                        <code className="font-mono font-bold text-[var(--accent)]">
                          {selectedTenant.slug}
                        </code>{" "}
                        · İzole DB:{" "}
                        <code className="font-mono text-[var(--muted)]">
                          {getTenantDbKey(selectedTenant.id)}
                        </code>
                      </p>
                      <p className="text-[11px] text-[var(--muted)] mt-0.5">
                        Müşteri Girişi:{" "}
                        <strong className="font-mono">
                          {selectedTenant.users[0]?.ad || "admin"} /{" "}
                          {selectedTenant.users[0]?.pin || "1234"}
                        </strong>{" "}
                        · Kayıt: {selectedTenant.olusturmaTarihi}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/?tenant=${encodeURIComponent(selectedTenant.slug)}`}
                        className="h-9 px-3 rounded-xl bg-[var(--accent)] hover:bg-[#0A84FF]/85 text-white text-xs font-semibold inline-flex items-center gap-1.5"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        Müşteri Ekranını Aç
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleToggleTenantSuspend(selectedTenant)}
                        className={`h-9 px-3 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                          selectedTenant.durum === "Askıda"
                            ? "bg-[#30D158]/15 border-[#30D158]/40 text-[#30D158]"
                            : "bg-[#FF9F0A]/15 border-[#FF9F0A]/30 text-[#FF9F0A]"
                        }`}
                      >
                        {selectedTenant.durum === "Askıda" ? (
                          <>
                            <Unlock className="w-3.5 h-3.5" /> Aktifleştir
                          </>
                        ) : (
                          <>
                            <Lock className="w-3.5 h-3.5" /> Askıya Al
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteTenant(selectedTenant)}
                        className="h-9 px-3 rounded-xl border border-[#FF453A]/30 bg-[var(--surface)] hover:bg-[#FF453A]/10 text-[#FF453A] text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Sil
                      </button>
                    </div>
                  </div>

                  {/* Plan & Status Controls */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-[var(--muted)] mb-1">
                        Abonelik Planı
                      </label>
                      <select
                        value={selectedTenant.plan}
                        onChange={(e) =>
                          handleChangeTenantPlan(selectedTenant, e.target.value as PlanTier)
                        }
                        className="w-full h-10 px-3 rounded-xl border border-[var(--border)] text-sm bg-[var(--surface)]"
                      >
                        <option value="Başlangıç">Başlangıç</option>
                        <option value="Profesyonel">Profesyonel</option>
                        <option value="Kurumsal">Kurumsal</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[var(--muted)] mb-1">
                        Hesap Durumu
                      </label>
                      <select
                        value={selectedTenant.durum}
                        onChange={(e) =>
                          updateTenantField(
                            selectedTenant.id,
                            (t) => ({ ...t, durum: e.target.value as TenantStatus }),
                            `Durum: ${e.target.value}`
                          )
                        }
                        className="w-full h-10 px-3 rounded-xl border border-[var(--border)] text-sm bg-[var(--surface)]"
                      >
                        <option value="Aktif">Aktif</option>
                        <option value="Deneme">Deneme</option>
                        <option value="Askıda">Askıda</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[var(--muted)] mb-1">
                        Abonelik Bitiş Tarihi
                      </label>
                      <input
                        type="date"
                        value={selectedTenant.abonelikBitis}
                        onChange={(e) =>
                          updateTenantField(selectedTenant.id, (t) => ({
                            ...t,
                            abonelikBitis: e.target.value,
                          }))
                        }
                        className="w-full h-10 px-3 rounded-xl border border-[var(--border)] text-sm bg-[var(--surface)]"
                      />
                    </div>
                  </div>

                  {/* Quotas & Feature Flags */}
                  <div className="rounded-xl bg-[var(--background-alt)] border border-white/[0.08] p-3.5 flex flex-col gap-3">
                    <div className="text-xs font-bold text-white/90 uppercase tracking-wide">
                      Plan Limitleri & Özellik Yetkileri
                    </div>
                    <div className="grid grid-cols-3 gap-2.5">
                      <div>
                        <label className="block text-[11px] text-[var(--muted)] mb-1">Maks Ürün</label>
                        <input
                          type="number"
                          value={selectedTenant.limitler.maksUrun}
                          onChange={(e) =>
                            updateTenantField(selectedTenant.id, (t) => ({
                              ...t,
                              limitler: {
                                ...t.limitler,
                                maksUrun: Math.max(1, parseInt(e.target.value, 10) || 1),
                              },
                            }))
                          }
                          className="w-full h-9 px-2.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-sm font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] text-[var(--muted)] mb-1">
                          Maks Kullanıcı
                        </label>
                        <input
                          type="number"
                          value={selectedTenant.limitler.maksKullanici}
                          onChange={(e) =>
                            updateTenantField(selectedTenant.id, (t) => ({
                              ...t,
                              limitler: {
                                ...t.limitler,
                                maksKullanici: Math.max(1, parseInt(e.target.value, 10) || 1),
                              },
                            }))
                          }
                          className="w-full h-9 px-2.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-sm font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] text-[var(--muted)] mb-1">
                          Aylık OCR Hakkı
                        </label>
                        <input
                          type="number"
                          value={selectedTenant.limitler.ocrHakkiAylik}
                          onChange={(e) =>
                            updateTenantField(selectedTenant.id, (t) => ({
                              ...t,
                              limitler: {
                                ...t.limitler,
                                ocrHakkiAylik: Math.max(0, parseInt(e.target.value, 10) || 0),
                              },
                            }))
                          }
                          className="w-full h-9 px-2.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-sm font-mono"
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      {[
                        { key: "sheetsSenkron" as const, label: "Google E-Tablo Senkron" },
                        { key: "excelDisaAktar" as const, label: "Excel Dışa Aktar" },
                        { key: "etiketPdf" as const, label: "Etiket PDF" },
                      ].map((flag) => (
                        <label
                          key={flag.key}
                          className="inline-flex items-center gap-2 text-xs font-medium text-white/80 cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={selectedTenant.limitler[flag.key]}
                            onChange={(e) =>
                              updateTenantField(
                                selectedTenant.id,
                                (t) => ({
                                  ...t,
                                  limitler: { ...t.limitler, [flag.key]: e.target.checked },
                                }),
                                `${flag.label}: ${e.target.checked ? "Açık" : "Kapalı"}`
                              )
                            }
                            className="w-4 h-4 accent-[var(--accent)]"
                          />
                          {flag.label}
                        </label>
                      ))}

                      <button
                        type="button"
                        onClick={() => {
                          updateTenantField(
                            selectedTenant.id,
                            (t) => ({ ...t, aylikOcrKullanim: 0 }),
                            "Aylık OCR sayacı sıfırlandı"
                          );
                          showToast("OCR sayacı sıfırlandı.", "info");
                        }}
                        className="ml-auto text-xs font-semibold text-[var(--accent)] hover:underline inline-flex items-center gap-1 cursor-pointer"
                      >
                        <RefreshCw className="w-3.5 h-3.5" /> OCR Sıfırla (
                        {selectedTenant.aylikOcrKullanim})
                      </button>
                    </div>
                  </div>

                  {/* Google Sheets Control for Tenant */}
                  <div className="rounded-xl bg-[var(--background-alt)] border border-white/[0.08] p-3.5 flex flex-col gap-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white/90 uppercase tracking-wide flex items-center gap-1.5">
                        <Cloud className="w-4 h-4 text-[var(--accent)]" /> Google E-Tablo & Barkod
                      </span>
                      <button
                        type="button"
                        disabled={syncingTenantId === selectedTenant.id}
                        onClick={() => handleSyncTenantSheets(selectedTenant)}
                        className="h-8 px-3 rounded-lg bg-[var(--accent)] hover:bg-[#0A84FF]/85 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                      >
                        {syncingTenantId === selectedTenant.id && (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        )}
                        Şimdi Senkronla
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <input
                        type="text"
                        value={selectedTenant.settings.googleSheetId}
                        onChange={(e) =>
                          updateTenantField(selectedTenant.id, (t) => ({
                            ...t,
                            settings: { ...t.settings, googleSheetId: e.target.value },
                          }))
                        }
                        placeholder="Google E-Tablo URL / ID"
                        className="sm:col-span-2 h-9 px-3 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-xs"
                      />
                      <input
                        type="text"
                        value={selectedTenant.settings.googleSheetSayfa}
                        onChange={(e) =>
                          updateTenantField(selectedTenant.id, (t) => ({
                            ...t,
                            settings: { ...t.settings, googleSheetSayfa: e.target.value },
                          }))
                        }
                        placeholder="Sayfa Adı"
                        className="h-9 px-3 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-xs"
                      />
                    </div>
                  </div>

                  {/* Tenant Users Quick Management */}
                  <div className="rounded-xl bg-[var(--background-alt)] border border-white/[0.08] p-3.5 flex flex-col gap-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white/90 uppercase tracking-wide flex items-center gap-1.5">
                        <Users className="w-4 h-4 text-[var(--accent)]" /> Firma Kullanıcıları (
                        {selectedTenant.users.length})
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          const ad = window.prompt("Yeni kullanıcı adı:");
                          if (!ad?.trim()) return;
                          const pin = window.prompt("PIN (min 4 hane):", "1234");
                          if (!pin || pin.trim().length < 4) return;
                          updateTenantField(
                            selectedTenant.id,
                            (t) => ({
                              ...t,
                              users: [
                                ...t.users,
                                {
                                  id: `u_${Date.now()}`,
                                  ad: ad.trim(),
                                  pin: pin.trim(),
                                  rol: "Personel" as UserRole,
                                  aktif: true,
                                },
                              ],
                            }),
                            `Kullanıcı eklendi: ${ad.trim()}`
                          );
                          showToast(`Kullanıcı eklendi: ${ad.trim()}`, "success");
                        }}
                        className="text-xs font-semibold text-[var(--accent)] hover:underline cursor-pointer"
                      >
                        + Kullanıcı Ekle
                      </button>
                    </div>
                    <div className="divide-y divide-white/[0.08]">
                      {selectedTenant.users.map((u) => (
                        <div key={u.id} className="py-1.5 flex items-center justify-between text-xs">
                          <div>
                            <strong className="text-white/90">{u.ad}</strong>{" "}
                            <span className="text-[var(--muted)]">({u.rol})</span>{" "}
                            <span className="font-mono text-[var(--muted)]">PIN: {u.pin}</span>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              updateTenantField(selectedTenant.id, (t) => ({
                                ...t,
                                users: t.users.map((x) =>
                                  x.id === u.id ? { ...x, aktif: !x.aktif } : x
                                ),
                              }))
                            }
                            className="px-2 py-0.5 rounded border border-[var(--border)] bg-[var(--surface)] text-[11px] font-medium cursor-pointer"
                          >
                            {u.aktif ? "Pasif Yap" : "Aktif Yap"}
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* =================================================================
            TAB 3: TÜM STOKLAR (GLOBAL INVENTORY CONTROL & EDITING)
            ================================================================= */}
        {tab === "inventory" && (
          <div className="flex flex-col gap-3">
            <div className="bg-[var(--surface)] rounded-2xl border border-white/[0.08] p-3 flex flex-wrap items-center gap-2">
              <select
                value={invTenantFilter}
                onChange={(e) => setInvTenantFilter(e.target.value)}
                className="h-10 px-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-xs sm:text-sm font-medium"
              >
                <option value="all">Tüm Firmalar ({db.tenants.length})</option>
                {db.tenants.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.ad} ({t.records.length})
                  </option>
                ))}
              </select>

              <div className="relative flex-1 min-w-[180px]">
                <Search className="w-4 h-4 text-[var(--muted)] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={invSearch}
                  onChange={(e) => setInvSearch(e.target.value)}
                  placeholder="Barkod, marka, ürün, firma ara..."
                  className="w-full h-10 pl-9 pr-3 rounded-xl border border-[var(--border)] text-sm focus:outline-none focus:border-[var(--accent)]"
                />
              </div>

              <button
                type="button"
                onClick={() => {
                  const targetTenantId =
                    invTenantFilter !== "all" ? invTenantFilter : db.tenants[0]?.id;
                  if (targetTenantId) openEditProductModal(targetTenantId, null);
                }}
                className="h-10 px-3.5 rounded-xl bg-[var(--accent)] hover:bg-[#0A84FF]/85 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" /> Ürün Ekle
              </button>

              <button
                type="button"
                onClick={() => {
                  const list = globalInventory.map((x) => x.record);
                  if (list.length === 0) {
                    showToast("Dışa aktarılacak kayıt yok.", "info");
                    return;
                  }
                  exportToExcel(list, "stoknet-global-envanter.xlsx");
                  showToast(`Global Excel indirildi (${list.length} kayıt).`, "success");
                }}
                className="h-10 px-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] hover:bg-white/[0.06] text-white/90 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-4 h-4 text-[#30D158]" /> Excel
              </button>

              <button
                type="button"
                onClick={() => setPrintRecords(globalInventory.map((x) => x.record))}
                disabled={globalInventory.length === 0}
                className="h-10 px-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] hover:bg-white/[0.06] text-white/90 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-45"
              >
                <Tag className="w-4 h-4 text-[#FF9F0A]" /> Etiket PDF
              </button>
            </div>

            <div className="bg-[var(--surface)] rounded-2xl border border-white/[0.08] shadow-xs overflow-hidden">
              {globalInventory.length === 0 ? (
                <div className="p-4">
                  <EmptyState
                    compact
                    title="Kriterlere uygun ürün kaydı bulunamadı"
                    description="Firma filtresini veya arama ifadesini değiştirerek tekrar deneyin."
                  />
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs sm:text-sm">
                    <thead className="bg-[var(--background-alt)] text-[var(--muted)] text-xs border-b border-white/[0.08]">
                      <tr>
                        <th className="px-3 py-2.5 font-semibold">Firma</th>
                        <th className="px-3 py-2.5 font-semibold">Barkod</th>
                        <th className="px-3 py-2.5 font-semibold">Ürün</th>
                        <th className="px-3 py-2.5 font-semibold">Stok</th>
                        <th className="px-3 py-2.5 font-semibold">Alış / Satış</th>
                        <th className="px-3 py-2.5 font-semibold text-right">İşlem</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.06]">
                      {globalInventory.map(({ tenant, record }) => (
                        <tr key={`${tenant.id}-${record.id}`} className="hover:bg-white/[0.04]">
                          <td className="px-3 py-2.5">
                            <span className="inline-block px-2 py-0.5 rounded-md bg-[var(--accent)]/15 text-[var(--accent)] text-[11px] font-bold">
                              {tenant.ad}
                            </span>
                            <div className="text-[10px] text-[var(--muted)] mt-0.5">
                              #{record.id} · {record.kullanici}
                            </div>
                          </td>
                          <td className="px-3 py-2.5 font-mono text-xs text-white/80">
                            {record.barkod}
                          </td>
                          <td className="px-3 py-2.5">
                            <div className="font-bold text-white">
                              {record.marka} {record.urunAdi}
                            </div>
                            <div className="text-[11px] text-[var(--muted)]">
                              {record.olcu ? `${record.olcu} · ` : ""}
                              {record.kategori || "-"} / {record.urunGrubu || "-"}
                            </div>
                          </td>
                          <td className="px-3 py-2.5 font-mono font-bold text-white">
                            {record.stok}
                          </td>
                          <td className="px-3 py-2.5 text-xs text-[var(--muted)] whitespace-nowrap">
                            {formatPrice(record.alisFiyati)} / {formatPrice(record.satisFiyati)}
                          </td>
                          <td className="px-3 py-2.5 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => setPrintRecords([record])}
                                title="Etiket"
                                className="p-1.5 rounded-lg border border-white/[0.08] hover:bg-white/10 text-[#FF9F0A] cursor-pointer"
                              >
                                <Tag className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => openEditProductModal(tenant.id, record)}
                                title="Düzenle"
                                className="p-1.5 rounded-lg border border-white/[0.08] hover:bg-white/10 text-[var(--accent)] cursor-pointer"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteGlobalProduct(tenant, record)}
                                title="Sil"
                                className="p-1.5 rounded-lg border border-[#FF453A]/30 hover:bg-[#FF453A]/10 text-[#FF453A] cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* =================================================================
            TAB 4: CANLI SÜREÇ & LOGLAR (GLOBAL AUDIT STREAM)
            ================================================================= */}
        {tab === "logs" && (
          <div className="bg-[var(--surface)] rounded-2xl border border-white/[0.08] shadow-xs p-4 flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-bold text-sm text-white">
                Platform Geneli Canlı İşlem Akışı
              </h2>
              <select
                value={logTenantFilter}
                onChange={(e) => setLogTenantFilter(e.target.value)}
                className="h-9 px-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-xs font-medium"
              >
                <option value="all">Tüm Firmalar & Sistem</option>
                <option value="system">Sadece Sistem</option>
                {db.tenants.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.ad}
                  </option>
                ))}
              </select>
            </div>

            <div className="divide-y divide-white/[0.06]">
              {db.globalAuditLogs
                .filter((l) => logTenantFilter === "all" || l.tenantId === logTenantFilter)
                .map((log) => (
                  <div key={log.id} className="py-2.5 flex items-start justify-between gap-3 text-xs">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center flex-wrap gap-1.5">
                        <span className="px-2 py-0.5 rounded bg-[var(--accent)]/15 text-[var(--accent)] font-bold text-[11px]">
                          {log.tenantAd}
                        </span>
                        <strong className="text-white/90">{log.kullanici}</strong>
                        <span className="px-1.5 py-0.5 rounded bg-white/[0.08] font-mono text-[11px] text-white/80">
                          {log.islem}
                        </span>
                        {log.hedefId !== undefined && (
                          <span className="font-mono text-[var(--muted)]">#id:{log.hedefId}</span>
                        )}
                      </div>
                      {log.detay && (
                        <div className="text-[var(--muted)] font-mono text-[11px] mt-0.5 break-all">
                          {log.detay}
                        </div>
                      )}
                    </div>
                    <div className="text-right font-mono text-[11px] text-[var(--muted)] shrink-0">
                      <div>{log.saat}</div>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* =================================================================
            TAB 5: SAAS AYARLARI (PLATFORM SETTINGS & BACKUP)
            ================================================================= */}
        {tab === "settings" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Global Announcement */}
            <div className="bg-[var(--surface)] rounded-2xl border border-white/[0.08] p-4 flex flex-col gap-3">
              <h2 className="font-bold text-sm text-white flex items-center gap-2">
                <Megaphone className="w-4 h-4 text-[#FF9F0A]" />
                Tüm Firmalara Canlı Duyuru Bandı
              </h2>
              <textarea
                rows={3}
                value={announcementInput}
                onChange={(e) => setAnnouncementInput(e.target.value)}
                placeholder="Örn: Bu gece 02:00'de bakım çalışması yapılacaktır. (Boş bırakılırsa gizlenir)"
                className="w-full p-3 rounded-xl border border-[var(--border)] text-sm focus:outline-none focus:border-[var(--accent)]"
              />
              <button
                type="button"
                onClick={() => {
                  commitDb(
                    (prev) => ({ ...prev, globalAnnouncement: announcementInput.trim() }),
                    {
                      tenantId: "system",
                      tenantAd: "Sistem",
                      islem: "duyuru",
                      detay: announcementInput.trim() || "(Duyuru kaldırıldı)",
                    }
                  );
                  showToast("Global duyuru güncellendi.", "success");
                }}
                className="h-11 rounded-xl bg-[var(--accent)] hover:bg-[#0A84FF]/85 text-white text-sm font-bold cursor-pointer"
              >
                Duyuruyu Yayınla / Güncelle
              </button>
            </div>

            {/* Super Admin Security & Backup */}
            <div className="bg-[var(--surface)] rounded-2xl border border-white/[0.08] p-4 flex flex-col gap-4">
              <div>
                <h2 className="font-bold text-sm text-white mb-2">Süper Admin PIN Değiştir</h2>
                <div className="flex items-center gap-2">
                  <input
                    type="password"
                    inputMode="numeric"
                    value={newAdminPin}
                    onChange={(e) => setNewAdminPin(e.target.value)}
                    placeholder="Yeni PIN (min 4 hane)"
                    className="flex-1 h-11 px-3 rounded-xl border border-[var(--border)] text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (newAdminPin.trim().length < 4) {
                        showToast("PIN en az 4 karakter olmalıdır.", "error");
                        return;
                      }
                      commitDb((prev) => ({ ...prev, superAdminPin: newAdminPin.trim() }));
                      setNewAdminPin("");
                      showToast("Süper Admin PIN güncellendi.", "success");
                    }}
                    className="h-11 px-4 rounded-xl bg-[var(--accent)] text-white text-xs font-bold cursor-pointer"
                  >
                    Güncelle
                  </button>
                </div>
              </div>

              <div className="border-t border-white/[0.06] pt-3 flex flex-col gap-2">
                <h2 className="font-bold text-sm text-white">Tam SaaS Yedekleme (JSON)</h2>
                <p className="text-xs text-[var(--muted)]">
                  Tüm firmaları, ürünleri, kullanıcıları ve ayarları tek JSON dosyasında yedekleyin
                  veya geri yükleyin.
                </p>
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={handleDownloadBackup}
                    className="h-11 rounded-xl border border-[var(--border)] bg-[var(--surface)] hover:bg-white/[0.06] text-white/90 text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Download className="w-4 h-4 text-[#30D158]" /> Yedek İndir
                  </button>
                  <button
                    type="button"
                    onClick={() => backupInputRef.current?.click()}
                    className="h-11 rounded-xl border border-[var(--border)] bg-[var(--surface)] hover:bg-white/[0.06] text-white/90 text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Upload className="w-4 h-4 text-[var(--accent)]" /> Yedek Yükle
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* ===================================================================
          CREATE TENANT MODAL
          =================================================================== */}
      {createTenantOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 no-print">
          <div className="w-full max-w-md bg-[var(--surface)] rounded-2xl shadow-2xl border border-white/[0.08] overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 bg-[var(--accent)] text-white">
              <span className="font-bold text-sm">Yeni SaaS Firması Oluştur</span>
              <button
                type="button"
                onClick={() => setCreateTenantOpen(false)}
                className="p-1 rounded-lg hover:bg-white/15"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreateTenantSubmit} className="p-4 flex flex-col gap-3">
              <input
                type="text"
                required
                value={newTenantForm.ad}
                onChange={(e) => setNewTenantForm((p) => ({ ...p, ad: e.target.value }))}
                placeholder="Firma Adı (ör. Anadolu Hırdavat)"
                className="h-11 px-3 rounded-xl border border-[var(--border)] text-sm"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={newTenantForm.sektor}
                  onChange={(e) => setNewTenantForm((p) => ({ ...p, sektor: e.target.value }))}
                  placeholder="Sektör"
                  className="h-11 px-3 rounded-xl border border-[var(--border)] text-sm"
                />
                <input
                  type="text"
                  value={newTenantForm.yetkiliAdi}
                  onChange={(e) => setNewTenantForm((p) => ({ ...p, yetkiliAdi: e.target.value }))}
                  placeholder="Yetkili Adı"
                  className="h-11 px-3 rounded-xl border border-[var(--border)] text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={newTenantForm.telefon}
                  onChange={(e) => setNewTenantForm((p) => ({ ...p, telefon: e.target.value }))}
                  placeholder="Telefon"
                  className="h-11 px-3 rounded-xl border border-[var(--border)] text-sm"
                />
                <input
                  type="email"
                  value={newTenantForm.eposta}
                  onChange={(e) => setNewTenantForm((p) => ({ ...p, eposta: e.target.value }))}
                  placeholder="E-posta"
                  className="h-11 px-3 rounded-xl border border-[var(--border)] text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={newTenantForm.plan}
                  onChange={(e) =>
                    setNewTenantForm((p) => ({ ...p, plan: e.target.value as PlanTier }))
                  }
                  className="h-11 px-3 rounded-xl border border-[var(--border)] text-sm bg-[var(--surface)]"
                >
                  <option value="Başlangıç">Başlangıç (Deneme)</option>
                  <option value="Profesyonel">Profesyonel</option>
                  <option value="Kurumsal">Kurumsal</option>
                </select>
                <input
                  type="text"
                  inputMode="numeric"
                  value={newTenantForm.adminPin}
                  onChange={(e) => setNewTenantForm((p) => ({ ...p, adminPin: e.target.value }))}
                  placeholder="Admin PIN (1234)"
                  className="h-11 px-3 rounded-xl border border-[var(--border)] text-sm"
                />
              </div>
              <button
                type="submit"
                className="w-full h-11 rounded-xl bg-[var(--accent)] hover:bg-[#0A84FF]/85 text-white font-bold text-sm cursor-pointer"
              >
                Firmayı Oluştur
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ===================================================================
          EDIT / ADD GLOBAL PRODUCT MODAL
          =================================================================== */}
      {editProductModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 no-print">
          <div className="w-full max-w-md bg-[var(--surface)] rounded-2xl shadow-2xl border border-white/[0.08] overflow-hidden max-h-[90dvh] flex flex-col">
            <div className="flex items-center justify-between px-4 py-3 bg-[var(--accent)] text-white">
              <span className="font-bold text-sm">
                {editProductModal.record
                  ? `Ürün Düzenle (#${editProductModal.record.id})`
                  : "Firmaya Yeni Ürün Ekle"}
              </span>
              <button
                type="button"
                onClick={() => setEditProductModal(null)}
                className="p-1 rounded-lg hover:bg-white/15"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form
              onSubmit={handleSaveGlobalProduct}
              className="p-4 flex flex-col gap-2.5 overflow-y-auto"
            >
              {!editProductModal.record && (
                <select
                  value={editProductModal.tenantId}
                  onChange={(e) =>
                    setEditProductModal((prev) =>
                      prev ? { ...prev, tenantId: e.target.value } : null
                    )
                  }
                  className="h-10 px-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-sm font-medium"
                >
                  {db.tenants.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.ad}
                    </option>
                  ))}
                </select>
              )}
              <input
                type="text"
                value={productForm.barkod}
                onChange={(e) => setProductForm((p) => ({ ...p, barkod: e.target.value }))}
                placeholder="Barkod (boş bırakılırsa sistem üretir)"
                className="h-10 px-3 rounded-xl border border-[var(--border)] text-sm font-mono"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  required
                  value={productForm.marka}
                  onChange={(e) => setProductForm((p) => ({ ...p, marka: e.target.value }))}
                  placeholder="Marka"
                  className="h-10 px-3 rounded-xl border border-[var(--border)] text-sm"
                />
                <input
                  type="text"
                  value={productForm.olcu}
                  onChange={(e) => setProductForm((p) => ({ ...p, olcu: e.target.value }))}
                  placeholder="Ölçü / Ebat"
                  className="h-10 px-3 rounded-xl border border-[var(--border)] text-sm"
                />
              </div>
              <input
                type="text"
                value={productForm.urunAdi}
                onChange={(e) => setProductForm((p) => ({ ...p, urunAdi: e.target.value }))}
                placeholder="Ürün Adı"
                className="h-10 px-3 rounded-xl border border-[var(--border)] text-sm"
              />
              <div className="grid grid-cols-3 gap-2">
                <input
                  type="number"
                  value={productForm.stok}
                  onChange={(e) => setProductForm((p) => ({ ...p, stok: e.target.value }))}
                  placeholder="Stok"
                  className="h-10 px-3 rounded-xl border border-[var(--border)] text-sm font-mono font-bold"
                />
                <input
                  type="text"
                  value={productForm.alisFiyati}
                  onChange={(e) => setProductForm((p) => ({ ...p, alisFiyati: e.target.value }))}
                  placeholder="Alış (₺)"
                  className="h-10 px-3 rounded-xl border border-[var(--border)] text-sm"
                />
                <input
                  type="text"
                  value={productForm.satisFiyati}
                  onChange={(e) => setProductForm((p) => ({ ...p, satisFiyati: e.target.value }))}
                  placeholder="Satış (₺)"
                  className="h-10 px-3 rounded-xl border border-[var(--border)] text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={productForm.kategori}
                  onChange={(e) => setProductForm((p) => ({ ...p, kategori: e.target.value }))}
                  placeholder="Kategori"
                  className="h-10 px-3 rounded-xl border border-[var(--border)] text-sm"
                />
                <input
                  type="text"
                  value={productForm.urunGrubu}
                  onChange={(e) => setProductForm((p) => ({ ...p, urunGrubu: e.target.value }))}
                  placeholder="Ürün Grubu"
                  className="h-10 px-3 rounded-xl border border-[var(--border)] text-sm"
                />
              </div>
              <button
                type="submit"
                className="mt-1 w-full h-11 rounded-xl bg-[var(--accent)] hover:bg-[#0A84FF]/85 text-white font-bold text-sm cursor-pointer"
              >
                Kaydet
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

