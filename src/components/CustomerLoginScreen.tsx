"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Building2,
  User,
  KeyRound,
  LogIn,
  UserPlus,
  ShieldCheck,
  AlertCircle,
  Database,
  ChevronDown,
  ChevronUp,
  Sun,
  Moon,
  Monitor,
  Globe,
  Mail,
  Sparkles,
  ArrowLeft,
} from "lucide-react";
import type { SaasDatabase, Tenant } from "@/types/saas";
import type { UserItem } from "@/types/inventory";
import { authenticateCustomer, registerCustomerTenant } from "@/lib/saas-store";
import { useAppPreferences } from "@/lib/theme-lang";

interface CustomerLoginScreenProps {
  db: SaasDatabase;
  initialTenantSlug?: string;
  initialMode?: "login" | "register";
  onLoginSuccess: (tenant: Tenant, user: UserItem, updatedDb?: SaasDatabase) => void;
}

export function CustomerLoginScreen({
  db,
  initialTenantSlug = "",
  initialMode = "login",
  onLoginSuccess,
}: CustomerLoginScreenProps) {
  const { t, resolvedLang, themePref, setThemePref, langPref, setLangPref } = useAppPreferences();
  const isEn = resolvedLang === "en";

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
  const [showHint, setShowHint] = useState(false);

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

  return (
    <main className="min-h-dvh bg-[#eff3f7] flex flex-col items-center justify-center p-4 gap-3">
      {/* Top Bar: Back to Home + Theme & Language */}
      <div className="w-full max-w-sm flex items-center justify-between gap-2 text-xs">
        <Link
          href="/"
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white border border-slate-200 text-slate-700 hover:text-[#1e4b75] font-semibold shadow-2xs"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          {isEn ? "Home" : "Ana Sayfa"}
        </Link>

        <div className="flex items-center gap-1.5">
          <div className="inline-flex items-center rounded-xl bg-white border border-slate-200 p-0.5 shadow-2xs">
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
                  title={opt.label}
                  className={`p-1.5 rounded-lg inline-flex items-center font-semibold transition-all cursor-pointer ${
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
                  className={`px-2 py-1 rounded-lg font-semibold transition-all cursor-pointer ${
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

      <div className="w-full max-w-sm bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden">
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
            className={`h-10 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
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
            className={`h-10 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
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
          <form onSubmit={handleLoginSubmit} className="p-5 flex flex-col gap-3.5">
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
                  placeholder="merkez-hirdavat"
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
              className="mt-1 w-full h-12 rounded-xl bg-[#1e4b75] hover:bg-[#173c5e] text-white font-bold text-sm flex items-center justify-center gap-2 active:scale-[0.99] transition-all cursor-pointer shadow-xs"
            >
              <LogIn className="w-4 h-4" />
              {t("signIn")}
            </button>

            <Link
              href="/app?demo=1"
              className="w-full h-11 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
            >
              <Sparkles className="w-4 h-4 text-emerald-600" />
              {isEn ? "Try Live Demo Without Signing Up" : "Kayıt Olmadan Canlı Demoyu Dene"}
            </Link>

            {/* Collapsible Saved Companies Helper */}
            <div className="pt-1 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowHint((v) => !v)}
                className="w-full py-1.5 text-xs font-semibold text-slate-500 hover:text-[#1e4b75] flex items-center justify-center gap-1 cursor-pointer"
              >
                <Database className="w-3.5 h-3.5" />
                <span>{t("savedDemoCredentials")}</span>
                {showHint ? (
                  <ChevronUp className="w-3.5 h-3.5" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5" />
                )}
              </button>

              {showHint && (
                <div className="mt-2 flex flex-col gap-1.5">
                  {db.tenants.map((tItem) => {
                    const firstActive = tItem.users.find((u) => u.aktif) || tItem.users[0];
                    return (
                      <button
                        key={tItem.id}
                        type="button"
                        onClick={() => {
                          setFirmaKodu(tItem.slug);
                          setKullaniciAdi(firstActive?.ad || "admin");
                          setPin(firstActive?.pin || "1234");
                          setError("");
                        }}
                        className="w-full text-left p-2.5 rounded-xl bg-slate-50 hover:bg-[#eef5fc] border border-slate-200 text-xs transition-colors cursor-pointer"
                      >
                        <div className="font-bold text-slate-800 flex items-center justify-between">
                          <span>{tItem.ad}</span>
                          <span className="text-[10px] font-mono text-[#1e4b75]">
                            {tItem.slug}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-500 font-mono mt-0.5">
                          {t("username")}: <strong>{firstActive?.ad || "admin"}</strong> · PIN:{" "}
                          <strong>{firstActive?.pin || "1234"}</strong>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <Link
              href="/super-admin"
              className="w-full h-10 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center justify-center gap-1.5"
            >
              <ShieldCheck className="w-4 h-4 text-[#1e4b75]" />
              {t("superAdminPanel")}
            </Link>
          </form>
        )}

        {/* REGISTER TAB (No verification required — instant isolated workspace) */}
        {mode === "register" && (
          <form onSubmit={handleRegisterSubmit} className="p-5 flex flex-col gap-3">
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
              className="mt-1 w-full h-12 rounded-xl bg-[#1f8f45] hover:bg-[#187638] text-white font-bold text-sm flex items-center justify-center gap-2 active:scale-[0.99] transition-all cursor-pointer shadow-xs"
            >
              <UserPlus className="w-4 h-4" />
              {isEn ? "Create Free Account & Enter" : "Ücretsiz Hesap Oluştur & Başla"}
            </button>

            <p className="text-[11px] text-slate-400 text-center leading-relaxed">
              {isEn
                ? "No verification or credit card required. Your isolated company workspace opens immediately."
                : "Doğrulama veya kart gerekmez. İşletmenize özel izole veritabanı anında açılır."}
            </p>
          </form>
        )}
      </div>
    </main>
  );
}
