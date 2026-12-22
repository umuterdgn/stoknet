"use client";

import React, { useRef, useState } from "react";
import {
  FileSpreadsheet,
  Cloud,
  Pencil,
  Trash2,
  X,
  Plus,
  Loader2,
  CheckCircle2,
  UserCheck,
  Database,
  Copy,
  Check,
  Upload,
  LogOut,
  Sun,
  Moon,
  Monitor,
  Globe,
} from "lucide-react";
import type {
  AuditLogItem,
  CategoryItem,
  SystemSettings,
  UserItem,
  UserRole,
} from "@/types/inventory";
import type { SheetsConfigStatus } from "@/actions/save-to-sheets";
import { QrCodeBlock } from "@/components/QrCodeModal";
import { useAppPreferences } from "@/lib/theme-lang";

interface SystemTabProps {
  tenantName: string;
  tenantSlug: string;
  tenantDbKey: string;
  appUrl: string;
  totalCount: number;
  todayCount: number;
  hasDraft: boolean;
  settings: SystemSettings;
  sheetsConfig: SheetsConfigStatus | null;
  users: UserItem[];
  activeUser: UserItem;
  categories: CategoryItem[];
  auditLogs: AuditLogItem[];
  isSyncingSheets: boolean;
  isDemoMode?: boolean;
  onDemoBlocked?: (reason: string) => void;
  onExportExcel: () => void;
  onImportExcel: (file: File) => void;
  onLogout: () => void;
  onSaveAndSyncSettings: (nextSettings: SystemSettings) => Promise<void>;
  onAddUser: (ad: string, pin: string, rol: UserRole) => void;
  onChangeUserPin: (userId: string) => void;
  onToggleUserActive: (userId: string) => void;
  onSwitchUser: (user: UserItem) => void;
  onAddCategory: () => void;
  onRenameCategory: (catId: string) => void;
  onDeleteCategory: (catId: string) => void;
  onAddGroup: (catId: string) => void;
  onRenameGroup: (catId: string, oldGroup: string) => void;
  onDeleteGroup: (catId: string, groupName: string) => void;
}

export function SystemTab({
  tenantName,
  tenantSlug,
  tenantDbKey,
  appUrl,
  totalCount,
  todayCount,
  hasDraft,
  settings,
  sheetsConfig,
  users,
  activeUser,
  categories,
  auditLogs,
  isSyncingSheets,
  isDemoMode = false,
  onDemoBlocked,
  onExportExcel,
  onImportExcel,
  onLogout,
  onSaveAndSyncSettings,
  onAddUser,
  onChangeUserPin,
  onToggleUserActive,
  onSwitchUser,
  onAddCategory,
  onRenameCategory,
  onDeleteCategory,
  onAddGroup,
  onRenameGroup,
  onDeleteGroup,
}: SystemTabProps) {
  const { t, themePref, setThemePref, langPref, setLangPref } = useAppPreferences();
  const isAdmin = activeUser.rol === "Yönetici";
  const [settingsDraft, setSettingsDraft] = useState<Partial<SystemSettings>>({});
  const prefixInput = settingsDraft.barkodOneki ?? settings.barkodOneki;
  const sheetIdInput = settingsDraft.googleSheetId ?? settings.googleSheetId;
  const sheetNameInput = settingsDraft.googleSheetSayfa ?? settings.googleSheetSayfa;
  const [copiedEmail, setCopiedEmail] = useState(false);
  const excelInputRef = useRef<HTMLInputElement | null>(null);

  const [newUserName, setNewUserName] = useState("");
  const [newUserPin, setNewUserPin] = useState("");
  const [newUserRole, setNewUserRole] = useState<UserRole>("Personel");
  const [userFormErr, setUserFormErr] = useState("");

  const handleSaveSettingsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) return;
    const cleanPrefix = prefixInput.replace(/\D/g, "").slice(0, 3) || "290";
    await onSaveAndSyncSettings({
      ...settings,
      barkodOneki: cleanPrefix,
      googleSheetId: sheetIdInput.trim(),
      googleSheetSayfa: sheetNameInput.trim() || "Ürünler",
    });
    setSettingsDraft({});
  };

  const handleAddUserSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const name = newUserName.trim();
    const pin = newUserPin.trim();
    if (!name) {
      setUserFormErr("Kullanıcı adı girin.");
      return;
    }
    if (pin.length < 4) {
      setUserFormErr("PIN en az 4 karakter olmalıdır.");
      return;
    }
    setUserFormErr("");
    onAddUser(name, pin, newUserRole);
    setNewUserName("");
    setNewUserPin("");
    setNewUserRole("Personel");
  };

  const effectiveSheetId = settings.googleSheetId || sheetsConfig?.defaultSheetId || "";
  const sheetsConnected = Boolean(sheetsConfig?.hasServiceAccount && effectiveSheetId);

  return (
    <div className="flex flex-col gap-3.5 pb-24">
      <input
        ref={excelInputRef}
        type="file"
        accept=".xlsx,.xls,.csv"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          e.target.value = "";
          if (f) onImportExcel(f);
        }}
      />

      {/* Firma Oturum & İzole DB Kartı */}
      <section className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-4 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="font-bold text-sm text-slate-900 truncate">{tenantName}</div>
          <div className="text-[11px] text-slate-500 flex items-center gap-1.5 mt-0.5 flex-wrap">
            <span className="font-mono text-[#1e4b75] font-semibold">Kod: {tenantSlug}</span>
            <span>·</span>
            <span className="inline-flex items-center gap-1 font-mono text-slate-500">
              <Database className="w-3 h-3" /> {tenantDbKey}
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={onLogout}
          className="h-9 px-3 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          {t("logout")}
        </button>
      </section>

      {/* Görünüm & Dil (Tema: Sistem / Açık / Koyu · Dil: Otomatik / TR / EN) */}
      <section className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-4 flex flex-col gap-3">
        <h2 className="text-[15px] font-bold text-slate-900">{t("appearanceAndLang")}</h2>

        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-slate-600">{t("theme")}</label>
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { id: "system" as const, icon: Monitor, label: t("themeSystem") },
                { id: "light" as const, icon: Sun, label: t("themeLight") },
                { id: "dark" as const, icon: Moon, label: t("themeDark") },
              ] as const
            ).map((opt) => {
              const Icon = opt.icon;
              const active = themePref === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setThemePref(opt.id)}
                  className={`h-10 rounded-xl border text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    active
                      ? "bg-[#1e4b75] border-[#1e4b75] text-white"
                      : "bg-white border-slate-300 text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-slate-600 flex items-center gap-1.5">
            <Globe className="w-3.5 h-3.5 text-[#1e4b75]" />
            {t("language")}
          </label>
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { id: "auto" as const, label: t("langAuto") },
                { id: "tr" as const, label: "Türkçe" },
                { id: "en" as const, label: "English" },
              ] as const
            ).map((opt) => {
              const active = langPref === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setLangPref(opt.id)}
                  className={`h-10 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                    active
                      ? "bg-[#1e4b75] border-[#1e4b75] text-white"
                      : "bg-white border-slate-300 text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Card 1: Bağlantı & QR Kod + Veriler */}
      <section className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-4 flex flex-col gap-4">
        <div>
          <h2 className="text-[15px] font-bold text-slate-900 mb-3">{t("connectionAndQr")}</h2>
          <QrCodeBlock url={appUrl} />
        </div>

        <div className="border-t border-slate-100 pt-3.5 flex flex-col gap-2">
          <h3 className="text-[15px] font-bold text-slate-900">{t("dataSection")}</h3>
          <p className="text-sm text-slate-700">
            {t("total")}: <strong>{totalCount}</strong> · {t("today")}: <strong>{todayCount}</strong> ·{" "}
            {t("draft")}: <strong>{hasDraft ? 1 : 0}</strong>
          </p>

          {/* Excel status (Import + Export) */}
          <div className="flex flex-col gap-2 text-xs text-slate-600 bg-slate-50 rounded-xl p-3 border border-slate-200/70">
            <div className="flex items-start gap-2">
              <FileSpreadsheet className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <div className="font-semibold text-slate-800">
                  Excel: {settings.sonExcelGuncelleme ? `Güncel (${settings.sonExcelGuncelleme})` : "Hazır"} → {tenantSlug}-urunler.xlsx
                </div>
                <div className="text-[11px] text-slate-500">
                  Mevcut Excel listenizi içeri aktarabilir veya tüm stokları .xlsx olarak indirebilirsiniz.
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  if (isDemoMode && onDemoBlocked) {
                    onDemoBlocked("Excel dosyasından ürün yüklemek için ücretsiz hesabınızı oluşturun.");
                    return;
                  }
                  excelInputRef.current?.click();
                }}
                className="h-9 px-2.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-slate-800 text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5 text-[#1e4b75]" />
                {t("uploadExcel")}
              </button>
              <button
                type="button"
                onClick={onExportExcel}
                className="h-9 px-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <FileSpreadsheet className="w-3.5 h-3.5" />
                {t("downloadExcel")}
              </button>
            </div>
          </div>

          {/* Google Sheets status */}
          <div className="flex items-start gap-2 text-xs text-slate-600 bg-slate-50 rounded-xl p-2.5 border border-slate-200/70">
            <Cloud
              className={`w-4 h-4 shrink-0 mt-0.5 ${
                sheetsConnected ? "text-emerald-600" : "text-slate-400"
              }`}
            />
            <div>
              <div className="font-semibold text-slate-800">
                Google E-Tablo:{" "}
                {sheetsConnected ? (
                  <span className="text-emerald-700">
                    Bağlı{settings.sonSheetsSenkron ? ` (${settings.sonSheetsSenkron})` : ""}
                  </span>
                ) : (
                  <span className="text-slate-500">
                    Kapalı (Aşağıdaki 3 adımla bağlayın)
                  </span>
                )}
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">
                Üretilen barkod öneki: <strong>{settings.barkodOneki}</strong>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Card 2: Sistem & Google E-Tablolar Ayarları + 3 Adımlı Rehber */}
      <section className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-4">
        <h2 className="text-[15px] font-bold text-slate-900 mb-3">
          {t("settingsAndSheets")}
        </h2>

        {!isAdmin && (
          <div className="mb-3 rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 text-xs text-amber-800 font-medium">
            {t("adminOnlyNotice")}
          </div>
        )}

        {/* Guided 3-step Google Sheets connection box */}
        <div className="mb-3.5 rounded-xl bg-[#eef5fc] border border-[#1e4b75]/20 p-3 text-xs text-slate-700 flex flex-col gap-1.5">
          <div className="font-bold text-[#1e4b75]">{t("sheetsGuideTitle")}</div>
          <ol className="list-decimal list-inside space-y-1 text-[11px] leading-relaxed">
            <li>Google E-Tablolar&apos;da (sheets.google.com) yeni bir tablo oluşturun.</li>
            <li>
              Sağ üstteki <strong>Paylaş</strong> butonundan aşağıdaki servis e-postasını{" "}
              <strong>Düzenleyici (Editor)</strong> olarak ekleyin:
              {sheetsConfig?.serviceEmail ? (
                <div className="mt-1 flex items-center gap-1.5">
                  <code className="px-2 py-1 rounded bg-white border border-slate-200 font-mono text-[10px] text-slate-800 break-all flex-1">
                    {sheetsConfig.serviceEmail}
                  </code>
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(sheetsConfig.serviceEmail);
                        setCopiedEmail(true);
                        setTimeout(() => setCopiedEmail(false), 2000);
                      } catch {}
                    }}
                    className="px-2 py-1 rounded bg-white border border-slate-300 text-[#1e4b75] font-semibold inline-flex items-center gap-1 shrink-0 cursor-pointer"
                  >
                    {copiedEmail ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                    {copiedEmail ? "Kopyalandı" : "Kopyala"}
                  </button>
                </div>
              ) : (
                <span className="text-red-600 font-semibold"> (.env.local servis hesabı eksik)</span>
              )}
            </li>
            <li>
              Tablonun URL&apos;sini aşağıya yapıştırıp <strong>Ayarları Kaydet &amp; Senkronla</strong>&apos;ya basın.
            </li>
          </ol>
        </div>
        <form onSubmit={handleSaveSettingsSubmit} className="flex flex-col gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              {t("barcodePrefixLabel")}
            </label>
            <input
              type="text"
              inputMode="numeric"
              maxLength={3}
              disabled={!isAdmin}
              value={prefixInput}
              onChange={(e) =>
                setSettingsDraft((prev) => ({
                  ...prev,
                  barkodOneki: e.target.value.replace(/\D/g, ""),
                }))
              }
              className="w-full h-11 px-3 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-[#1e4b75] focus:ring-2 focus:ring-[#1e4b75]/15 disabled:opacity-60"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              {t("sheetIdLabel")}
            </label>
            <input
              type="text"
              disabled={!isAdmin}
              value={sheetIdInput}
              onChange={(e) =>
                setSettingsDraft((prev) => ({ ...prev, googleSheetId: e.target.value }))
              }
              placeholder={t("sheetIdPlaceholder")}
              className="w-full h-11 px-3 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#1e4b75] focus:ring-2 focus:ring-[#1e4b75]/15 disabled:opacity-60"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              {t("sheetNameLabel")}
            </label>
            <input
              type="text"
              disabled={!isAdmin}
              value={sheetNameInput}
              onChange={(e) =>
                setSettingsDraft((prev) => ({ ...prev, googleSheetSayfa: e.target.value }))
              }
              placeholder="Ürünler"
              className="w-full h-11 px-3 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-[#1e4b75] focus:ring-2 focus:ring-[#1e4b75]/15 disabled:opacity-60"
            />
          </div>

          <div className="text-xs text-slate-600">
            {t("serviceKeyLabel")} (
            <code className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 font-mono text-[11px]">
              .env.local
            </code>
            ):{" "}
            {sheetsConfig?.hasServiceAccount ? (
              <span className="font-bold text-emerald-700 inline-flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Mevcut ({sheetsConfig.serviceEmailMasked})
              </span>
            ) : (
              <strong className="text-slate-800">Yok</strong>
            )}
          </div>

          <button
            type="submit"
            disabled={isSyncingSheets || !isAdmin}
            className="w-full h-12 rounded-xl bg-[#1e4b75] hover:bg-[#173c5e] text-white font-semibold text-sm flex items-center justify-center gap-2 active:scale-[0.99] transition-all cursor-pointer disabled:opacity-50"
          >
            {isSyncingSheets && <Loader2 className="w-4 h-4 animate-spin" />}
            {t("saveAndSync")}
          </button>
        </form>
      </section>

      {/* Card 3: Kullanıcılar */}
      <section className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-4 flex flex-col gap-3">
        <h2 className="text-[15px] font-bold text-slate-900">{t("usersTitle")}</h2>

        <div className="divide-y divide-slate-100">
          {users.map((u) => {
            const isCurrent = u.id === activeUser.id;
            return (
              <div key={u.id} className="py-2.5 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => u.aktif && onSwitchUser(u)}
                  disabled={!u.aktif}
                  className="flex items-center gap-2 text-left min-w-0 cursor-pointer disabled:opacity-50"
                >
                  <span className="font-bold text-sm text-slate-900 truncate">{u.ad}</span>
                  <span className="text-xs text-slate-500">{u.rol}</span>
                  {isCurrent && (
                    <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-semibold">
                      <UserCheck className="w-3 h-3" /> {t("active")}
                    </span>
                  )}
                  {!u.aktif && (
                    <span className="px-1.5 py-0.5 rounded-full bg-slate-100 text-slate-500 text-[10px]">
                      {t("passive")}
                    </span>
                  )}
                </button>

                <div className="flex items-center gap-1.5 shrink-0">
                  {(isAdmin || isCurrent) && (
                    <button
                      type="button"
                      onClick={() => onChangeUserPin(u.id)}
                      className="px-2.5 py-1 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium active:scale-95 transition-all cursor-pointer"
                    >
                      PIN
                    </button>
                  )}
                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => onToggleUserActive(u.id)}
                      disabled={isCurrent}
                      className="px-2.5 py-1 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium active:scale-95 transition-all cursor-pointer disabled:opacity-40"
                    >
                      {u.aktif ? t("makePassive") : t("makeActive")}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {isAdmin && (
          <form onSubmit={handleAddUserSubmit} className="flex flex-col gap-2.5 pt-2 border-t border-slate-100">
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={newUserName}
                onChange={(e) => setNewUserName(e.target.value)}
                placeholder={t("namePlaceholder")}
                className="h-11 px-3 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#1e4b75]"
              />
              <input
                type="password"
                inputMode="numeric"
                value={newUserPin}
                onChange={(e) => setNewUserPin(e.target.value)}
                placeholder={t("pinPlaceholder")}
                className="h-11 px-3 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#1e4b75]"
              />
            </div>
            <select
              value={newUserRole}
              onChange={(e) => setNewUserRole(e.target.value as UserRole)}
              className="h-11 px-3 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-[#1e4b75]"
            >
              <option value="Personel">{t("roleStaff")}</option>
              <option value="Yönetici">{t("roleAdmin")}</option>
            </select>
            {userFormErr && <p className="text-xs text-red-600">{userFormErr}</p>}
            <button
              type="submit"
              className="w-full h-11 rounded-xl bg-[#1e4b75] hover:bg-[#173c5e] text-white font-semibold text-sm active:scale-[0.99] transition-all cursor-pointer"
            >
              {t("add")}
            </button>
          </form>
        )}
      </section>

      {/* Card 4: Kategoriler & Gruplar */}
      <section className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-4 flex flex-col gap-3">
        <h2 className="text-[15px] font-bold text-slate-900">{t("categoriesTitle")}</h2>

        <div className="divide-y divide-slate-100">
          {categories.map((cat) => (
            <div key={cat.id} className="py-3 first:pt-0 flex flex-col gap-2">
              <div className="flex items-center flex-wrap gap-1.5">
                <span className="font-bold text-sm text-slate-900 mr-1">{cat.ad}</span>
                <button
                  type="button"
                  onClick={() => onRenameCategory(cat.id)}
                  aria-label="Kategoriyi düzenle"
                  title="Kategoriyi düzenle"
                  className="p-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-amber-500 active:scale-95 transition-all cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteCategory(cat.id)}
                  aria-label="Kategoriyi sil"
                  title="Kategoriyi sil"
                  className="p-1.5 rounded-lg border border-red-200 bg-white hover:bg-red-50 text-red-600 active:scale-95 transition-all cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onAddGroup(cat.id)}
                  className="px-2.5 py-1 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium inline-flex items-center gap-1 active:scale-95 transition-all cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Grup
                </button>
              </div>

              <div className="flex items-center flex-wrap gap-1.5">
                {cat.gruplar.map((grp) => (
                  <div
                    key={grp}
                    className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 text-slate-700 text-xs overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => onRenameGroup(cat.id, grp)}
                      title="Grubu düzenle"
                      className="inline-flex items-center gap-1 pl-2.5 pr-1.5 py-1 hover:bg-slate-100 cursor-pointer"
                    >
                      <span>{grp}</span>
                      <Pencil className="w-3 h-3 text-amber-500" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteGroup(cat.id, grp)}
                      aria-label={`${grp} grubunu sil`}
                      title="Grubu sil"
                      className="px-1.5 py-1 border-l border-slate-200 hover:bg-red-50 text-slate-400 hover:text-red-600 cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={onAddCategory}
          className="w-full h-11 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-sm font-semibold inline-flex items-center justify-center gap-1.5 active:scale-[0.99] transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" /> {t("newCategory")}
        </button>
      </section>

      {/* Card 5: Son İşlem Kayıtları */}
      <section className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-4 flex flex-col gap-2">
        <h2 className="text-[15px] font-bold text-slate-900 mb-1">{t("recentLogsTitle")}</h2>

        {auditLogs.length === 0 ? (
          <p className="text-xs text-slate-400">{t("noLogsYet")}</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {auditLogs.slice(0, 25).map((log) => (
              <div key={log.id} className="py-2 flex items-start justify-between gap-2 text-xs">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center flex-wrap gap-1.5">
                    <strong className="text-slate-800">{log.kullanici}</strong>
                    <span className="text-slate-400">·</span>
                    <span className="px-1.5 py-0.5 rounded bg-[#eef2ff] text-slate-700 font-mono text-[11px]">
                      {log.islem}
                    </span>
                    {log.hedefId !== undefined && (
                      <span className="text-slate-500 font-mono">#id:{log.hedefId}</span>
                    )}
                  </div>
                  {log.detay && (
                    <div className="text-slate-500 font-mono text-[11px] mt-0.5 break-all">
                      {log.detay}
                    </div>
                  )}
                </div>
                <span className="text-slate-400 font-mono text-[11px] shrink-0">{log.saat}</span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

