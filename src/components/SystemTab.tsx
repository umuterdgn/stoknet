"use client";

import React, { useState } from "react";
import {
  FileSpreadsheet,
  Cloud,
  Pencil,
  Plus,
  Loader2,
  CheckCircle2,
  UserCheck,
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

interface SystemTabProps {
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
  onExportExcel: () => void;
  onSaveAndSyncSettings: (nextSettings: SystemSettings) => Promise<void>;
  onAddUser: (ad: string, pin: string, rol: UserRole) => void;
  onChangeUserPin: (userId: string) => void;
  onToggleUserActive: (userId: string) => void;
  onSwitchUser: (user: UserItem) => void;
  onAddCategory: () => void;
  onRenameCategory: (catId: string) => void;
  onAddGroup: (catId: string) => void;
  onRenameGroup: (catId: string, oldGroup: string) => void;
}

export function SystemTab({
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
  onExportExcel,
  onSaveAndSyncSettings,
  onAddUser,
  onChangeUserPin,
  onToggleUserActive,
  onSwitchUser,
  onAddCategory,
  onRenameCategory,
  onAddGroup,
  onRenameGroup,
}: SystemTabProps) {
  const [prefixInput, setPrefixInput] = useState(settings.barkodOneki);
  const [sheetIdInput, setSheetIdInput] = useState(settings.googleSheetId);
  const [sheetNameInput, setSheetNameInput] = useState(settings.googleSheetSayfa);

  const [newUserName, setNewUserName] = useState("");
  const [newUserPin, setNewUserPin] = useState("");
  const [newUserRole, setNewUserRole] = useState<UserRole>("Personel");
  const [userFormErr, setUserFormErr] = useState("");

  const handleSaveSettingsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPrefix = prefixInput.replace(/\D/g, "").slice(0, 3) || "290";
    await onSaveAndSyncSettings({
      ...settings,
      barkodOneki: cleanPrefix,
      googleSheetId: sheetIdInput.trim(),
      googleSheetSayfa: sheetNameInput.trim() || "Ürünler",
    });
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
      {/* Card 1: Bağlantı & QR Kod + Veriler */}
      <section className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-4 flex flex-col gap-4">
        <div>
          <h2 className="text-[15px] font-bold text-slate-900 mb-3">Bağlantı & QR Kod</h2>
          <QrCodeBlock url={appUrl} />
        </div>

        <div className="border-t border-slate-100 pt-3.5 flex flex-col gap-2">
          <h3 className="text-[15px] font-bold text-slate-900">Veriler</h3>
          <p className="text-sm text-slate-700">
            Toplam kayıt: <strong>{totalCount}</strong> · Bugün: <strong>{todayCount}</strong> ·
            Taslak: <strong>{hasDraft ? 1 : 0}</strong>
          </p>

          {/* Excel status */}
          <div className="flex items-start justify-between gap-2 text-xs text-slate-600 bg-slate-50 rounded-xl p-2.5 border border-slate-200/70">
            <div className="flex items-start gap-2">
              <FileSpreadsheet className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <div className="font-semibold text-slate-800">
                  Excel: {settings.sonExcelGuncelleme ? `Güncel (${settings.sonExcelGuncelleme})` : "Hazır"} → urunler.xlsx
                </div>
                <div className="text-[11px] text-slate-500">
                  Tek tıkla tüm envanteri .xlsx dosyası olarak indirir.
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={onExportExcel}
              className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shrink-0 active:scale-95 transition-all cursor-pointer"
            >
              İndir
            </button>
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
                    Kapalı (.env servis hesabı ve Tablo ID gerekli)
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

      {/* Card 2: Sistem & Google E-Tablolar Ayarları */}
      <section className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-4">
        <h2 className="text-[15px] font-bold text-slate-900 mb-3">
          Sistem & Google E-Tablolar Ayarları
        </h2>
        <form onSubmit={handleSaveSettingsSubmit} className="flex flex-col gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Üretilen barkod öneki (GS1 mağaza içi: 200–299)
            </label>
            <input
              type="text"
              inputMode="numeric"
              maxLength={3}
              value={prefixInput}
              onChange={(e) => setPrefixInput(e.target.value.replace(/\D/g, ""))}
              className="w-full h-11 px-3 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-[#1e4b75] focus:ring-2 focus:ring-[#1e4b75]/15"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Google E-Tablo ID veya Bağlantısı (isteğe bağlı)
            </label>
            <input
              type="text"
              value={sheetIdInput}
              onChange={(e) => setSheetIdInput(e.target.value)}
              placeholder="Tablo URL'si veya ID'si"
              className="w-full h-11 px-3 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#1e4b75] focus:ring-2 focus:ring-[#1e4b75]/15"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Google E-Tablo Sayfa Adı
            </label>
            <input
              type="text"
              value={sheetNameInput}
              onChange={(e) => setSheetNameInput(e.target.value)}
              placeholder="Ürünler"
              className="w-full h-11 px-3 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-[#1e4b75] focus:ring-2 focus:ring-[#1e4b75]/15"
            />
          </div>

          <div className="text-xs text-slate-600">
            Servis hesabı anahtarı (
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
            disabled={isSyncingSheets}
            className="w-full h-12 rounded-xl bg-[#1e4b75] hover:bg-[#173c5e] text-white font-semibold text-sm flex items-center justify-center gap-2 active:scale-[0.99] transition-all cursor-pointer disabled:opacity-60"
          >
            {isSyncingSheets && <Loader2 className="w-4 h-4 animate-spin" />}
            Ayarları Kaydet & Senkronla
          </button>
        </form>
      </section>

      {/* Card 3: Kullanıcılar */}
      <section className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-4 flex flex-col gap-3">
        <h2 className="text-[15px] font-bold text-slate-900">Kullanıcılar</h2>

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
                      <UserCheck className="w-3 h-3" /> Aktif
                    </span>
                  )}
                  {!u.aktif && (
                    <span className="px-1.5 py-0.5 rounded-full bg-slate-100 text-slate-500 text-[10px]">
                      Pasif
                    </span>
                  )}
                </button>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => onChangeUserPin(u.id)}
                    className="px-2.5 py-1 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium active:scale-95 transition-all cursor-pointer"
                  >
                    PIN
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleUserActive(u.id)}
                    disabled={isCurrent}
                    className="px-2.5 py-1 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium active:scale-95 transition-all cursor-pointer disabled:opacity-40"
                  >
                    {u.aktif ? "Pasif yap" : "Aktif yap"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <form onSubmit={handleAddUserSubmit} className="flex flex-col gap-2.5 pt-2 border-t border-slate-100">
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              value={newUserName}
              onChange={(e) => setNewUserName(e.target.value)}
              placeholder="Ad"
              className="h-11 px-3 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#1e4b75]"
            />
            <input
              type="password"
              inputMode="numeric"
              value={newUserPin}
              onChange={(e) => setNewUserPin(e.target.value)}
              placeholder="PIN (min 4)"
              className="h-11 px-3 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#1e4b75]"
            />
          </div>
          <select
            value={newUserRole}
            onChange={(e) => setNewUserRole(e.target.value as UserRole)}
            className="h-11 px-3 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-[#1e4b75]"
          >
            <option value="Personel">Personel</option>
            <option value="Yönetici">Yönetici</option>
          </select>
          {userFormErr && <p className="text-xs text-red-600">{userFormErr}</p>}
          <button
            type="submit"
            className="w-full h-11 rounded-xl bg-[#1e4b75] hover:bg-[#173c5e] text-white font-semibold text-sm active:scale-[0.99] transition-all cursor-pointer"
          >
            Ekle
          </button>
        </form>
      </section>

      {/* Card 4: Kategoriler & Gruplar */}
      <section className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-4 flex flex-col gap-3">
        <h2 className="text-[15px] font-bold text-slate-900">Kategoriler & Gruplar</h2>

        <div className="divide-y divide-slate-100">
          {categories.map((cat) => (
            <div key={cat.id} className="py-3 first:pt-0 flex flex-col gap-2">
              <div className="flex items-center flex-wrap gap-2">
                <span className="font-bold text-sm text-slate-900">{cat.ad}</span>
                <button
                  type="button"
                  onClick={() => onRenameCategory(cat.id)}
                  aria-label="Kategoriyi düzenle"
                  className="p-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-amber-500 active:scale-95 transition-all cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" />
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
                  <button
                    key={grp}
                    type="button"
                    onClick={() => onRenameGroup(cat.id, grp)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs cursor-pointer"
                  >
                    <span>{grp}</span>
                    <Pencil className="w-3 h-3 text-amber-500" />
                  </button>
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
          <Plus className="w-4 h-4" /> Yeni kategori
        </button>
      </section>

      {/* Card 5: Son İşlem Kayıtları */}
      <section className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-4 flex flex-col gap-2">
        <h2 className="text-[15px] font-bold text-slate-900 mb-1">Son İşlem Kayıtları</h2>

        {auditLogs.length === 0 ? (
          <p className="text-xs text-slate-400">Henüz işlem kaydı bulunmuyor.</p>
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

