"use client";

import React, { useRef, useState } from "react";
import {
  FileSpreadsheet,
  Cloud,
  Pencil,
  Plus,
  Loader2,
  CheckCircle2,
  UserCheck,
  Database,
  Copy,
  Check,
  Upload,
  LogOut,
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
  onAddGroup: (catId: string) => void;
  onRenameGroup: (catId: string, oldGroup: string) => void;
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
  onAddGroup,
  onRenameGroup,
}: SystemTabProps) {
  const [prefixInput, setPrefixInput] = useState(settings.barkodOneki);
  const [sheetIdInput, setSheetIdInput] = useState(settings.googleSheetId);
  const [sheetNameInput, setSheetNameInput] = useState(settings.googleSheetSayfa);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const excelInputRef = useRef<HTMLInputElement | null>(null);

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
      <section className="bg-[var(--surface)] rounded-2xl border border-white/[0.08] shadow-xs p-4 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="font-bold text-sm text-white truncate">{tenantName}</div>
          <div className="text-[11px] text-[var(--muted)] flex items-center gap-1.5 mt-0.5 flex-wrap">
            <span className="font-mono text-[var(--accent)] font-semibold">Kod: {tenantSlug}</span>
            <span>·</span>
            <span className="inline-flex items-center gap-1 font-mono text-[var(--muted)]">
              <Database className="w-3 h-3" /> {tenantDbKey}
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={onLogout}
          className="h-9 px-3 rounded-xl border border-[#FF453A]/30 bg-[#FF453A]/15 hover:bg-[#FF453A]/20 text-[#FF453A] text-xs font-bold inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          Çıkış Yap
        </button>
      </section>

      {/* Card 1: Bağlantı & QR Kod + Veriler */}
      <section className="bg-[var(--surface)] rounded-2xl border border-white/[0.08] shadow-xs p-4 flex flex-col gap-4">
        <div>
          <h2 className="text-[15px] font-bold text-white mb-3">Bağlantı & QR Kod</h2>
          <QrCodeBlock url={appUrl} />
        </div>

        <div className="border-t border-white/[0.06] pt-3.5 flex flex-col gap-2">
          <h3 className="text-[15px] font-bold text-white">Veriler</h3>
          <p className="text-sm text-white/80">
            Toplam kayıt: <strong>{totalCount}</strong> · Bugün: <strong>{todayCount}</strong> ·
            Taslak: <strong>{hasDraft ? 1 : 0}</strong>
          </p>

          {/* Excel status (Import + Export) */}
          <div className="flex flex-col gap-2 text-xs text-[var(--muted)] bg-[var(--background-alt)] rounded-xl p-3 border border-white/[0.08]">
            <div className="flex items-start gap-2">
              <FileSpreadsheet className="w-4 h-4 text-[#30D158] shrink-0 mt-0.5" />
              <div>
                <div className="font-semibold text-white/90">
                  Excel: {settings.sonExcelGuncelleme ? `Güncel (${settings.sonExcelGuncelleme})` : "Hazır"} → {tenantSlug}-urunler.xlsx
                </div>
                <div className="text-[11px] text-[var(--muted)]">
                  Mevcut Excel listenizi içeri aktarabilir veya tüm stokları .xlsx olarak indirebilirsiniz.
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => excelInputRef.current?.click()}
                className="h-9 px-2.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] hover:bg-white/10 text-white/90 text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5 text-[var(--accent)]" />
                Excel Yükle
              </button>
              <button
                type="button"
                onClick={onExportExcel}
                className="h-9 px-2.5 rounded-lg bg-[#30D158] hover:bg-[#30D158]/85 text-[#0A0A0C] text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <FileSpreadsheet className="w-3.5 h-3.5" />
                Excel İndir
              </button>
            </div>
          </div>

          {/* Google Sheets status */}
          <div className="flex items-start gap-2 text-xs text-[var(--muted)] bg-[var(--background-alt)] rounded-xl p-2.5 border border-white/[0.08]">
            <Cloud
              className={`w-4 h-4 shrink-0 mt-0.5 ${
                sheetsConnected ? "text-[#30D158]" : "text-[var(--muted)]"
              }`}
            />
            <div>
              <div className="font-semibold text-white/90">
                Google E-Tablo:{" "}
                {sheetsConnected ? (
                  <span className="text-[#30D158]">
                    Bağlı{settings.sonSheetsSenkron ? ` (${settings.sonSheetsSenkron})` : ""}
                  </span>
                ) : (
                  <span className="text-[var(--muted)]">
                    Kapalı (Aşağıdaki 3 adımla bağlayın)
                  </span>
                )}
              </div>
              <div className="text-[11px] text-[var(--muted)] mt-0.5">
                Üretilen barkod öneki: <strong>{settings.barkodOneki}</strong>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Card 2: Sistem & Google E-Tablolar Ayarları + 3 Adımlı Rehber */}
      <section className="bg-[var(--surface)] rounded-2xl border border-white/[0.08] shadow-xs p-4">
        <h2 className="text-[15px] font-bold text-white mb-3">
          Sistem & Google E-Tablolar Ayarları
        </h2>

        {/* Guided 3-step Google Sheets connection box */}
        <div className="mb-3.5 rounded-xl bg-[var(--accent)]/15 border border-[var(--accent)]/20 p-3 text-xs text-white/80 flex flex-col gap-1.5">
          <div className="font-bold text-[var(--accent)]">Google E-Tablo Nasıl Bağlanır? (3 Adım)</div>
          <ol className="list-decimal list-inside space-y-1 text-[11px] leading-relaxed">
            <li>Google E-Tablolar&apos;da (sheets.google.com) yeni bir tablo oluşturun.</li>
            <li>
              Sağ üstteki <strong>Paylaş</strong> butonundan aşağıdaki servis e-postasını{" "}
              <strong>Düzenleyici (Editor)</strong> olarak ekleyin:
              {sheetsConfig?.serviceEmail ? (
                <div className="mt-1 flex items-center gap-1.5">
                  <code className="px-2 py-1 rounded bg-[var(--surface)] border border-white/[0.08] font-mono text-[10px] text-white/90 break-all flex-1">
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
                    className="px-2 py-1 rounded bg-[var(--surface)] border border-[var(--border)] text-[var(--accent)] font-semibold inline-flex items-center gap-1 shrink-0 cursor-pointer"
                  >
                    {copiedEmail ? <Check className="w-3 h-3 text-[#30D158]" /> : <Copy className="w-3 h-3" />}
                    {copiedEmail ? "Kopyalandı" : "Kopyala"}
                  </button>
                </div>
              ) : (
                <span className="text-[#FF453A] font-semibold"> (.env.local servis hesabı eksik)</span>
              )}
            </li>
            <li>
              Tablonun URL&apos;sini aşağıya yapıştırıp <strong>Ayarları Kaydet &amp; Senkronla</strong>&apos;ya basın.
            </li>
          </ol>
        </div>
        <form onSubmit={handleSaveSettingsSubmit} className="flex flex-col gap-3">
          <div>
            <label className="block text-xs font-medium text-[var(--muted)] mb-1">
              Üretilen barkod öneki (GS1 mağaza içi: 200–299)
            </label>
            <input
              type="text"
              inputMode="numeric"
              maxLength={3}
              value={prefixInput}
              onChange={(e) => setPrefixInput(e.target.value.replace(/\D/g, ""))}
              className="w-full h-11 px-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-sm text-white focus:outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/15"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[var(--muted)] mb-1">
              Google E-Tablo ID veya Bağlantısı (isteğe bağlı)
            </label>
            <input
              type="text"
              value={sheetIdInput}
              onChange={(e) => setSheetIdInput(e.target.value)}
              placeholder="Tablo URL'si veya ID'si"
              className="w-full h-11 px-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-sm text-white placeholder:text-[var(--muted)] focus:outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/15"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[var(--muted)] mb-1">
              Google E-Tablo Sayfa Adı
            </label>
            <input
              type="text"
              value={sheetNameInput}
              onChange={(e) => setSheetNameInput(e.target.value)}
              placeholder="Ürünler"
              className="w-full h-11 px-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-sm text-white focus:outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/15"
            />
          </div>

          <div className="text-xs text-[var(--muted)]">
            Servis hesabı anahtarı (
            <code className="px-1.5 py-0.5 rounded bg-white/[0.08] text-white/80 font-mono text-[11px]">
              .env.local
            </code>
            ):{" "}
            {sheetsConfig?.hasServiceAccount ? (
              <span className="font-bold text-[#30D158] inline-flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Mevcut ({sheetsConfig.serviceEmailMasked})
              </span>
            ) : (
              <strong className="text-white/90">Yok</strong>
            )}
          </div>

          <button
            type="submit"
            disabled={isSyncingSheets}
            className="w-full h-12 rounded-xl bg-[var(--accent)] hover:bg-[#0A84FF]/85 text-white font-semibold text-sm flex items-center justify-center gap-2 active:scale-[0.99] transition-all cursor-pointer disabled:opacity-60"
          >
            {isSyncingSheets && <Loader2 className="w-4 h-4 animate-spin" />}
            Ayarları Kaydet & Senkronla
          </button>
        </form>
      </section>

      {/* Card 3: Kullanıcılar */}
      <section className="bg-[var(--surface)] rounded-2xl border border-white/[0.08] shadow-xs p-4 flex flex-col gap-3">
        <h2 className="text-[15px] font-bold text-white">Kullanıcılar</h2>

        <div className="divide-y divide-white/[0.06]">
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
                  <span className="font-bold text-sm text-white truncate">{u.ad}</span>
                  <span className="text-xs text-[var(--muted)]">{u.rol}</span>
                  {isCurrent && (
                    <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-[#30D158]/15 text-[#30D158] border border-[#30D158]/30 text-[10px] font-semibold">
                      <UserCheck className="w-3 h-3" /> Aktif
                    </span>
                  )}
                  {!u.aktif && (
                    <span className="px-1.5 py-0.5 rounded-full bg-white/[0.08] text-[var(--muted)] text-[10px]">
                      Pasif
                    </span>
                  )}
                </button>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => onChangeUserPin(u.id)}
                    className="px-2.5 py-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] hover:bg-white/[0.06] text-white/80 text-xs font-medium active:scale-95 transition-all cursor-pointer"
                  >
                    PIN
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleUserActive(u.id)}
                    disabled={isCurrent}
                    className="px-2.5 py-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] hover:bg-white/[0.06] text-white/80 text-xs font-medium active:scale-95 transition-all cursor-pointer disabled:opacity-40"
                  >
                    {u.aktif ? "Pasif yap" : "Aktif yap"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <form onSubmit={handleAddUserSubmit} className="flex flex-col gap-2.5 pt-2 border-t border-white/[0.06]">
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              value={newUserName}
              onChange={(e) => setNewUserName(e.target.value)}
              placeholder="Ad"
              className="h-11 px-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-sm text-white placeholder:text-[var(--muted)] focus:outline-none focus:border-[var(--accent)]"
            />
            <input
              type="password"
              inputMode="numeric"
              value={newUserPin}
              onChange={(e) => setNewUserPin(e.target.value)}
              placeholder="PIN (min 4)"
              className="h-11 px-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-sm text-white placeholder:text-[var(--muted)] focus:outline-none focus:border-[var(--accent)]"
            />
          </div>
          <select
            value={newUserRole}
            onChange={(e) => setNewUserRole(e.target.value as UserRole)}
            className="h-11 px-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-sm text-white focus:outline-none focus:border-[var(--accent)]"
          >
            <option value="Personel">Personel</option>
            <option value="Yönetici">Yönetici</option>
          </select>
          {userFormErr && <p className="text-xs text-[#FF453A]">{userFormErr}</p>}
          <button
            type="submit"
            className="w-full h-11 rounded-xl bg-[var(--accent)] hover:bg-[#0A84FF]/85 text-white font-semibold text-sm active:scale-[0.99] transition-all cursor-pointer"
          >
            Ekle
          </button>
        </form>
      </section>

      {/* Card 4: Kategoriler & Gruplar */}
      <section className="bg-[var(--surface)] rounded-2xl border border-white/[0.08] shadow-xs p-4 flex flex-col gap-3">
        <h2 className="text-[15px] font-bold text-white">Kategoriler & Gruplar</h2>

        <div className="divide-y divide-white/[0.06]">
          {categories.map((cat) => (
            <div key={cat.id} className="py-3 first:pt-0 flex flex-col gap-2">
              <div className="flex items-center flex-wrap gap-2">
                <span className="font-bold text-sm text-white">{cat.ad}</span>
                <button
                  type="button"
                  onClick={() => onRenameCategory(cat.id)}
                  aria-label="Kategoriyi düzenle"
                  className="p-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] hover:bg-white/[0.06] text-[#FF9F0A] active:scale-95 transition-all cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onAddGroup(cat.id)}
                  className="px-2.5 py-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] hover:bg-white/[0.06] text-white/80 text-xs font-medium inline-flex items-center gap-1 active:scale-95 transition-all cursor-pointer"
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
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full border border-white/[0.08] bg-[var(--background-alt)] hover:bg-white/10 text-white/80 text-xs cursor-pointer"
                  >
                    <span>{grp}</span>
                    <Pencil className="w-3 h-3 text-[#FF9F0A]" />
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={onAddCategory}
          className="w-full h-11 rounded-xl border border-[var(--border)] bg-[var(--surface)] hover:bg-white/[0.06] text-white/90 text-sm font-semibold inline-flex items-center justify-center gap-1.5 active:scale-[0.99] transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Yeni kategori
        </button>
      </section>

      {/* Card 5: Son İşlem Kayıtları */}
      <section className="bg-[var(--surface)] rounded-2xl border border-white/[0.08] shadow-xs p-4 flex flex-col gap-2">
        <h2 className="text-[15px] font-bold text-white mb-1">Son İşlem Kayıtları</h2>

        {auditLogs.length === 0 ? (
          <p className="text-xs text-[var(--muted)] text-center py-3">Henüz işlem kaydı bulunmuyor.</p>
        ) : (
          <div className="divide-y divide-white/[0.06]">
            {auditLogs.slice(0, 25).map((log) => (
              <div key={log.id} className="py-2 flex items-start justify-between gap-2 text-xs">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center flex-wrap gap-1.5">
                    <strong className="text-white/90">{log.kullanici}</strong>
                    <span className="text-[var(--muted)]">·</span>
                    <span className="px-1.5 py-0.5 rounded bg-[var(--accent)]/15 text-white/80 font-mono text-[11px]">
                      {log.islem}
                    </span>
                    {log.hedefId !== undefined && (
                      <span className="text-[var(--muted)] font-mono">#id:{log.hedefId}</span>
                    )}
                  </div>
                  {log.detay && (
                    <div className="text-[var(--muted)] font-mono text-[11px] mt-0.5 break-all">
                      {log.detay}
                    </div>
                  )}
                </div>
                <span className="text-[var(--muted)] font-mono text-[11px] shrink-0">{log.saat}</span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

