"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Building2,
  User,
  KeyRound,
  LogIn,
  ShieldCheck,
  AlertCircle,
  Database,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import type { SaasDatabase, Tenant } from "@/types/saas";
import type { UserItem } from "@/types/inventory";
import { authenticateCustomer } from "@/lib/saas-store";

interface CustomerLoginScreenProps {
  db: SaasDatabase;
  initialTenantSlug?: string;
  onLoginSuccess: (tenant: Tenant, user: UserItem) => void;
}

export function CustomerLoginScreen({
  db,
  initialTenantSlug = "",
  onLoginSuccess,
}: CustomerLoginScreenProps) {
  const [firmaKodu, setFirmaKodu] = useState(initialTenantSlug);
  const [kullaniciAdi, setKullaniciAdi] = useState("");
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [showHint, setShowHint] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const result = authenticateCustomer(db, firmaKodu, kullaniciAdi, pin);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    onLoginSuccess(result.tenant, result.user);
  };

  return (
    <main className="min-h-dvh bg-[#000000] flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-sm bg-[#141417] rounded-2xl border border-white/[0.08] shadow-xl overflow-hidden">
        {/* Header */}
        <div className="bg-[#141417] text-white px-5 py-5 flex items-center gap-3 border-b border-white/[0.08]">
          <div className="w-11 h-11 rounded-xl bg-white/15 border border-white/25 flex items-center justify-center shrink-0">
            <Building2 className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-lg leading-tight">StokNet</h1>
            <p className="text-xs text-white/80">Firma Müşteri Girişi · İzole Veritabanı</p>
          </div>
        </div>

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="p-5 flex flex-col gap-3.5">
          <div>
            <label className="block text-xs font-semibold text-[#8E8E93] mb-1">
              Firma Kodu
            </label>
            <div className="relative">
              <Building2 className="w-4 h-4 text-[#8E8E93]/70 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={firmaKodu}
                onChange={(e) => setFirmaKodu(e.target.value)}
                placeholder="ör. merkez-hirdavat"
                autoComplete="organization"
                className="w-full h-11 pl-10 pr-3 rounded-xl border border-white/[0.12] bg-[#141417] text-sm text-white placeholder:text-[#8E8E93] focus:outline-none focus:border-[#0A84FF] focus:ring-2 focus:ring-[#0A84FF]/15"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#8E8E93] mb-1">
              Kullanıcı Adı
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-[#8E8E93]/70 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={kullaniciAdi}
                onChange={(e) => setKullaniciAdi(e.target.value)}
                placeholder="ör. admin"
                autoComplete="username"
                className="w-full h-11 pl-10 pr-3 rounded-xl border border-white/[0.12] bg-[#141417] text-sm text-white placeholder:text-[#8E8E93] focus:outline-none focus:border-[#0A84FF] focus:ring-2 focus:ring-[#0A84FF]/15"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#8E8E93] mb-1">
              PIN / Şifre
            </label>
            <div className="relative">
              <KeyRound className="w-4 h-4 text-[#8E8E93]/70 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                inputMode="numeric"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder="••••"
                autoComplete="current-password"
                className="w-full h-11 pl-10 pr-3 rounded-xl border border-white/[0.12] bg-[#141417] text-sm font-mono tracking-widest text-white placeholder:text-[#8E8E93] focus:outline-none focus:border-[#0A84FF] focus:ring-2 focus:ring-[#0A84FF]/15"
              />
            </div>
          </div>

          {error && (
            <div className="flex items-start gap-2 rounded-xl bg-[#FF453A]/10 border border-[#FF453A]/30 px-3 py-2.5 text-xs text-[#FF453A] font-medium">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            className="mt-1 w-full h-12 rounded-xl bg-[#0A84FF] hover:bg-[#0070E0] text-white font-bold text-sm flex items-center justify-center gap-2 active:scale-[0.99] transition-all cursor-pointer shadow-xs"
          >
            <LogIn className="w-4 h-4" />
            Giriş Yap
          </button>

          {/* Collapsible Demo Credentials Helper */}
          <div className="pt-1 border-t border-white/[0.06]">
            <button
              type="button"
              onClick={() => setShowHint((v) => !v)}
              className="w-full py-1.5 text-xs font-semibold text-[#8E8E93] hover:text-[#0A84FF] flex items-center justify-center gap-1 cursor-pointer"
            >
              <Database className="w-3.5 h-3.5" />
              <span>Kayıtlı Firma Giriş Bilgileri</span>
              {showHint ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>

            {showHint && (
              <div className="mt-2 flex flex-col gap-1.5">
                {db.tenants.map((t) => {
                  const firstActive = t.users.find((u) => u.aktif) || t.users[0];
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        setFirmaKodu(t.slug);
                        setKullaniciAdi(firstActive?.ad || "admin");
                        setPin(firstActive?.pin || "1234");
                        setError("");
                      }}
                      className="w-full text-left p-2.5 rounded-xl bg-white/[0.04] hover:bg-[#0A84FF]/10 border border-white/[0.08] text-xs transition-colors cursor-pointer"
                    >
                      <div className="font-bold text-white/90 flex items-center justify-between">
                        <span>{t.ad}</span>
                        <span className="text-[10px] font-mono text-[#0A84FF]">{t.slug}</span>
                      </div>
                      <div className="text-[11px] text-[#8E8E93] font-mono mt-0.5">
                        Kullanıcı: <strong>{firstActive?.ad || "admin"}</strong> · PIN:{" "}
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
            className="w-full h-10 rounded-xl border border-white/[0.12] bg-[#141417] hover:bg-white/[0.06] text-white/80 text-xs font-semibold flex items-center justify-center gap-1.5"
          >
            <ShieldCheck className="w-4 h-4 text-[#0A84FF]" />
            Süper Admin Paneli
          </Link>
        </form>
      </div>
    </main>
  );
}

