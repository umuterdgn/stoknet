"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Building2,
  User,
  KeyRound,
  LogIn,
  UserPlus,
  AlertCircle,
  Sun,
  Moon,
  Monitor,
  Globe,
  Mail,
  ArrowLeft,
  ArrowRight,
  ScanBarcode,
  Layers,
  FileSpreadsheet,
  Sparkles,
} from "lucide-react";
import type { SaasDatabase, Tenant } from "@/types/saas";
import type { UserItem } from "@/types/inventory";
import { authenticateCustomer, registerCustomerTenant } from "@/lib/saas-store";
import { useAppPreferences } from "@/lib/theme-lang";

interface CustomerLoginScreenProps {
  db: SaasDatabase;
  initialTenantSlug?: string;
  initialMode?: "login" | "register";
  isMobileApp?: boolean;
  onLoginSuccess: (tenant: Tenant, user: UserItem, updatedDb?: SaasDatabase) => void;
}

export function CustomerLoginScreen({
  db,
  initialTenantSlug = "",
  initialMode = "login",
  isMobileApp = false,
  onLoginSuccess,
}: CustomerLoginScreenProps) {
  const { t, resolvedLang, themePref, setThemePref, langPref, setLangPref } = useAppPreferences();
  const isEn = resolvedLang === "en";

  // Mobil uygulamada ilk acilista hos geldiniz (onboarding) ekrani gosterilir
  const [showWelcome, setShowWelcome] = useState<boolean>(isMobileApp);
  const [mode, setMode] = useState<"login" | "register">(initialMode);

  // Login form state
  const [firmaKodu, setFirmaKodu] = useState(initialTenantSlug);
  const [kullaniciAdi, setKullaniciAdi] = useState("");
  const [pin, setPin] = useState("");

  // Register form state
  const [regAdSoyad, setRegAdSoyad] = useState("");
  const [regIsletmeAdi, setRegIsletmeAdi] = useState("");
  const [regIletisim, setRegIletisim] = useState("");
  const [regKullaniciAdi, setRegKullaniciAdi] = useState("admin");
  const [regPin, setRegPin] = useState("");

  const [error, setError] = useState("");

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const result = authenticateCustomer(db, firmaKodu, kullaniciAdi, pin);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    onLoginSuccess(result.tenant, result.user);
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const result = registerCustomerTenant(db, {
      yetkiliAdi: regAdSoyad,
      isletmeAdi: regIsletmeAdi,
      iletisim: regIletisim,
      kullaniciAdi: regKullaniciAdi || "admin",
      pin: regPin,
    });
    if (!result.ok) {
      setError(result.error);
      return;
    }
    onLoginSuccess(result.tenant, result.user, result.db);
  };

  // =========================================================================
  // MOBIL UYGULAMA ILK KARSILAMA (WELCOME / ONBOARDING) EKRANI
  // =========================================================================
  if (showWelcome) {
    return (
      <main className="min-h-dvh bg-[#eff3f7] flex flex-col justify-between p-5 safe-top safe-bottom ios-screen-enter">
        {/* Top Controls: Theme & Language */}
        <div className="w-full max-w-sm mx-auto flex items-center justify-end gap-1.5 text-xs">
          <div className="inline-flex items-center rounded-xl bg-white border border-slate-200 p-0.5 shadow-2xs">
            {(
              [
                { id: "light" as const, icon: Sun, label: t("themeLight") },
                { id: "dark" as const, icon: Moon, label: t("themeDark") },
                { id: "system" as const, icon: Monitor, label: t("themeSystem") },
              ] as const
            ).map((opt) => {
              const Icon = opt.icon;
              const active = themePref === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setThemePref(opt.id)}
                  title={opt.label}
                  className={`p-1.5 rounded-lg inline-flex items-center font-semibold cursor-pointer ${
                    active ? "bg-[#1e4b75] text-white" : "text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                </button>
              );
            })}
          </div>

          <div className="inline-flex items-center rounded-xl bg-white border border-slate-200 p-0.5 shadow-2xs">
            <Globe className="w-3.5 h-3.5 text-slate-400 mx-1" />
            {(
              [
                { id: "tr" as const, label: "TR" },
                { id: "en" as const, label: "EN" },
              ] as const
            ).map((opt) => {
              const active =
                langPref === opt.id || (langPref === "auto" && resolvedLang === opt.id);
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setLangPref(opt.id)}
                  className={`px-2 py-1 rounded-lg font-semibold cursor-pointer ${
                    active ? "bg-[#1e4b75] text-white" : "text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Center Hero */}
        <div className="w-full max-w-sm mx-auto flex flex-col items-center text-center gap-5 my-auto py-6">
          <div className="w-20 h-20 rounded-3xl bg-white shadow-lg border border-slate-200/80 flex items-center justify-center p-2.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/icon-192.svg" alt="StokNet" className="w-full h-full rounded-2xl" />
          </div>

          <div className="flex flex-col gap-2">
            <div className="inline-flex items-center gap-1.5 self-center px-3 py-1 rounded-full bg-white border border-slate-200 text-[11px] font-extrabold text-[#1e4b75] shadow-2xs">
              <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
              {isEn ? "Smart Mobile Inventory" : "Akıllı Mobil Stok Yönetimi"}
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
              stok<span className="text-[#16a34a]">net</span>
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed max-w-xs mx-auto">
              {isEn
                ? "Scan barcodes, read labels with AI, manage your 2D/3D warehouse shelves, and sync live."
                : "Barkod okutun, yapay zeka ile etiket tarayın, 2D/3D depo raflarınızı yönetin ve anlık senkronize edin."}
            </p>
          </div>

          {/* 3 Clean Feature Cards */}
          <div className="w-full flex flex-col gap-2.5 text-left">
            <div className="bg-white rounded-2xl border border-slate-200/90 p-3.5 flex items-center gap-3 shadow-2xs">
              <div className="w-10 h-10 rounded-xl bg-[#eef5fc] text-[#1e4b75] flex items-center justify-center shrink-0">
                <ScanBarcode className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs font-extrabold text-slate-900">
                  {isEn ? "3-Second Barcode & AI OCR" : "3 Saniyede Barkod & AI Etiket"}
                </div>
                <div className="text-[11px] text-slate-500">
                  {isEn ? "Instant scanning & automatic brand recognition" : "Hızlı kamera tarama ve otomatik marka/ürün okuma"}
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200/90 p-3.5 flex items-center gap-3 shadow-2xs">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
                <Layers className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs font-extrabold text-slate-900">
                  {isEn ? "2D/3D Shelf & Aisle Map" : "2D/3D Depo & Reyon Haritası"}
                </div>
                <div className="text-[11px] text-slate-500">
                  {isEn ? "Pinpoint every product down to the exact shelf" : "Her ürünü reyon ve raf bazında nokta atışı bulun"}
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200/90 p-3.5 flex items-center gap-3 shadow-2xs">
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center shrink-0">
                <FileSpreadsheet className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs font-extrabold text-slate-900">
                  {isEn ? "Excel & Google Sheets Sync" : "Excel & Google E-Tablo Senkronu"}
                </div>
                <div className="text-[11px] text-slate-500">
                  {isEn ? "Export reports and print barcode labels anytime" : "Tek tıkla Excel raporu alın, etiket yazdırın"}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Primary Actions */}
        <div className="w-full max-w-sm mx-auto flex flex-col gap-2.5 pb-2">
          <button
            type="button"
            onClick={() => {
              setMode("register");
              setShowWelcome(false);
            }}
            className="w-full h-13 rounded-2xl bg-[#1e4b75] hover:bg-[#173c5e] text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-md cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            {isEn ? "Create Free Account" : "Hesap Oluştur ve Başla"}
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => {
              setMode("login");
              setShowWelcome(false);
            }}
            className="w-full h-12 rounded-2xl bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
          >
            <LogIn className="w-4 h-4 text-[#1e4b75]" />
            {isEn ? "I Already Have an Account — Sign In" : "Hesabım Var — Giriş Yap"}
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-dvh bg-[#eff3f7] flex flex-col items-center justify-center p-4 gap-3 safe-top safe-bottom ios-screen-enter">
      {/* Top Bar: Back + Theme & Language */}
      <div className="w-full max-w-sm flex items-center justify-between gap-2 text-xs">
        {isMobileApp ? (
          <button
            type="button"
            onClick={() => setShowWelcome(true)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white border border-slate-200 text-slate-700 hover:text-[#1e4b75] font-semibold shadow-2xs cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            {isEn ? "Back" : "Geri"}
          </button>
        ) : (
          <Link
            href="/"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white border border-slate-200 text-slate-700 hover:text-[#1e4b75] font-semibold shadow-2xs"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            {isEn ? "Home" : "Ana Sayfa"}
          </Link>
        )}

        <div className="flex items-center gap-1.5">
          <div className="inline-flex items-center rounded-xl bg-white border border-slate-200 p-0.5 shadow-2xs">
            {(
              [
                { id: "light" as const, icon: Sun, label: t("themeLight") },
                { id: "dark" as const, icon: Moon, label: t("themeDark") },
                { id: "system" as const, icon: Monitor, label: t("themeSystem") },
              ] as const
            ).map((opt) => {
              const Icon = opt.icon;
              const active = themePref === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setThemePref(opt.id)}
                  title={opt.label}
                  className={`p-1.5 rounded-lg inline-flex items-center font-semibold cursor-pointer ${
                    active ? "bg-[#1e4b75] text-white" : "text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                </button>
              );
            })}
          </div>

          <div className="inline-flex items-center rounded-xl bg-white border border-slate-200 p-0.5 shadow-2xs">
            <Globe className="w-3.5 h-3.5 text-slate-400 mx-1" />
            {(
              [
                { id: "tr" as const, label: "TR" },
                { id: "en" as const, label: "EN" },
              ] as const
            ).map((opt) => {
              const active =
                langPref === opt.id || (langPref === "auto" && resolvedLang === opt.id);
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setLangPref(opt.id)}
                  className={`px-2 py-1 rounded-lg font-semibold cursor-pointer ${
                    active ? "bg-[#1e4b75] text-white" : "text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="w-full max-w-sm bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden ios-modal-enter">
        {/* Header with Official StokNet Logo */}
        <div className="bg-[#1e4b75] text-white px-5 py-4 flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/icon-192.svg"
            alt="StokNet Logo"
            className="w-11 h-11 rounded-xl shadow-sm shrink-0"
          />
          <div>
            <h1 className="font-extrabold text-lg leading-tight tracking-tight">
              stok<span className="text-emerald-300">net</span>
            </h1>
            <p className="text-xs text-white/80">{t("loginSubtitle")}</p>
          </div>
        </div>

        {/* Mode Switch Tabs: Giriş Yap / Kayıt Ol */}
        <div className="grid grid-cols-2 bg-slate-100 p-1.5 gap-1 border-b border-slate-200">
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setError("");
            }}
            className={`h-10 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer ${
              mode === "login"
                ? "bg-white text-[#1e4b75] shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <LogIn className="w-4 h-4" />
            {isEn ? "Sign In" : "Giriş Yap"}
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("register");
              setError("");
            }}
            className={`h-10 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer ${
              mode === "register"
                ? "bg-white text-[#1e4b75] shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <UserPlus className="w-4 h-4" />
            {isEn ? "Create Account" : "Kayıt Ol"}
          </button>
        </div>

        {/* LOGIN TAB */}
        {mode === "login" && (
          <form onSubmit={handleLoginSubmit} className="p-5 flex flex-col gap-3.5 ios-slide-enter">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                {t("companyCode")}
              </label>
              <div className="relative">
                <Building2 className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={firmaKodu}
                  onChange={(e) => setFirmaKodu(e.target.value)}
                  placeholder={isEn ? "company-code" : "firma-kodu"}
                  autoComplete="organization"
                  className="w-full h-11 pl-10 pr-3 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#1e4b75] focus:ring-2 focus:ring-[#1e4b75]/15"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                {t("username")}
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={kullaniciAdi}
                  onChange={(e) => setKullaniciAdi(e.target.value)}
                  placeholder="admin"
                  autoComplete="username"
                  className="w-full h-11 pl-10 pr-3 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#1e4b75] focus:ring-2 focus:ring-[#1e4b75]/15"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                {t("pinPassword")}
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  inputMode="numeric"
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  placeholder="••••"
                  autoComplete="current-password"
                  className="w-full h-11 pl-10 pr-3 rounded-xl border border-slate-300 bg-white text-sm font-mono tracking-widest text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#1e4b75] focus:ring-2 focus:ring-[#1e4b75]/15"
                />
              </div>
            </div>

            {error && (
              <div className="flex items-start gap-2 rounded-xl bg-red-50 border border-red-200 px-3 py-2.5 text-xs text-red-700 font-medium">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              className="mt-1 w-full h-12 rounded-xl bg-[#1e4b75] hover:bg-[#173c5e] text-white font-bold text-sm flex items-center justify-center gap-2 cursor-pointer shadow-xs"
            >
              <LogIn className="w-4 h-4" />
              {t("signIn")}
            </button>
          </form>
        )}

        {/* REGISTER TAB */}
        {mode === "register" && (
          <form onSubmit={handleRegisterSubmit} className="p-5 flex flex-col gap-3 ios-slide-enter">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                {isEn ? "Full Name" : "Ad Soyad"}
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={regAdSoyad}
                  onChange={(e) => setRegAdSoyad(e.target.value)}
                  placeholder={isEn ? "e.g. John Doe" : "Örn: Ahmet Yılmaz"}
                  className="w-full h-11 pl-10 pr-3 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#1e4b75] focus:ring-2 focus:ring-[#1e4b75]/15"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                {isEn ? "Business / Store Name" : "İşletme Adı"}
              </label>
              <div className="relative">
                <Building2 className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={regIsletmeAdi}
                  onChange={(e) => setRegIsletmeAdi(e.target.value)}
                  placeholder={isEn ? "e.g. Metro Hardware" : "Örn: Yılmaz Hırdavat & Elektrik"}
                  className="w-full h-11 pl-10 pr-3 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#1e4b75] focus:ring-2 focus:ring-[#1e4b75]/15"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                {isEn ? "Email or Phone" : "E-posta veya Telefon"}
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={regIletisim}
                  onChange={(e) => setRegIletisim(e.target.value)}
                  placeholder={isEn ? "info@company.com or 05xx..." : "ornek@firma.com veya 05xx xxx xx xx"}
                  className="w-full h-11 pl-10 pr-3 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#1e4b75] focus:ring-2 focus:ring-[#1e4b75]/15"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  {t("username")}
                </label>
                <input
                  type="text"
                  value={regKullaniciAdi}
                  onChange={(e) => setRegKullaniciAdi(e.target.value)}
                  placeholder="admin"
                  className="w-full h-11 px-3 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-[#1e4b75]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  {isEn ? "PIN (min 4)" : "PIN (en az 4)"}
                </label>
                <input
                  type="password"
                  inputMode="numeric"
                  required
                  minLength={4}
                  value={regPin}
                  onChange={(e) => setRegPin(e.target.value)}
                  placeholder="1234"
                  className="w-full h-11 px-3 rounded-xl border border-slate-300 bg-white text-sm font-mono tracking-widest text-slate-900 focus:outline-none focus:border-[#1e4b75]"
                />
              </div>
            </div>

            {error && (
              <div className="flex items-start gap-2 rounded-xl bg-red-50 border border-red-200 px-3 py-2.5 text-xs text-red-700 font-medium">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              className="mt-1 w-full h-12 rounded-xl bg-[#1f8f45] hover:bg-[#187638] text-white font-bold text-sm flex items-center justify-center gap-2 cursor-pointer shadow-xs"
            >
              <UserPlus className="w-4 h-4" />
              {isEn ? "Create Free Account & Enter" : "Ücretsiz Hesap Oluştur & Başla"}
            </button>

            <p className="text-[11px] text-slate-400 text-center leading-relaxed">
              {isEn
                ? "Your session stays signed in automatically on this device."
                : "Kayıt sonrası oturumunuz bu cihazda otomatik olarak açık kalır."}
            </p>
          </form>
        )}
      </div>
    </main>
  );
}
