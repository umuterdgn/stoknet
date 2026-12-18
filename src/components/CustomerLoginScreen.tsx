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
    <main className="min-h-dvh bg-[var(--background)] flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-sm bg-[var(--surface)] rounded-2xl border border-white/[0.08] shadow-xl overflow-hidden">
        {/* Header */}
        <div className="bg-[var(--accent)] text-white px-5 py-5 flex items-center gap-3">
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
            <label className="block text-xs font-semibold text-[var(--muted)] mb-1">
              Firma Kodu
            </label>
            <div className="relative">
              <Building2 className="w-4 h-4 text-[var(--muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={firmaKodu}
                onChange={(e) => setFirmaKodu(e.target.value)}
                placeholder="ör. merkez-hirdavat"
                autoComplete="organization"
                className="w-full h-11 pl-10 pr-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-sm text-white placeholder:text-[var(--muted)] focus:outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/15"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--muted)] mb-1">
              Kullanıcı Adı
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-[var(--muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={kullaniciAdi}
                onChange={(e) => setKullaniciAdi(e.target.value)}
                placeholder="ör. admin"
                autoComplete="username"
                className="w-full h-11 pl-10 pr-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-sm text-white placeholder:text-[var(--muted)] focus:outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/15"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--muted)] mb-1">
              PIN / Şifre
            </label>
            <div className="relative">
              <KeyRound className="w-4 h-4 text-[var(--muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                inputMode="numeric"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder="••••"
                autoComplete="current-password"
                className="w-full h-11 pl-10 pr-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-sm font-mono tracking-widest text-white placeholder:text-[var(--muted)] focus:outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/15"
              />
            </div>
          </div>

          {error && (
            <div className="flex items-start gap-2 rounded-xl bg-[#FF453A]/15 border border-[#FF453A]/30 px-3 py-2.5 text-xs text-[#FF453A] font-medium">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            className="mt-1 w-full h-12 rounded-xl bg-[var(--accent)] hover:bg-[#0A84FF]/85 text-white font-bold text-sm flex items-center justify-center gap-2 active:scale-[0.99] transition-all cursor-pointer shadow-xs"
          >
            <LogIn className="w-4 h-4" />
            Giriş Yap
          </button>

          {/* Collapsible Demo Credentials Helper */}
          <div className="pt-1 border-t border-white/[0.06]">
            <button
              type="button"
              onClick={() => setShowHint((v) => !v)}
              className="w-full py-1.5 text-xs font-semibold text-[var(--muted)] hover:text-[var(--accent)] flex items-center justify-center gap-1 cursor-pointer"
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
                      className="w-full text-left p-2.5 rounded-xl bg-[var(--background-alt)] hover:bg-[var(--accent)]/15 border border-white/[0.08] text-xs transition-colors cursor-pointer"
                    >
                      <div className="font-bold text-white/90 flex items-center justify-between">
                        <span>{t.ad}</span>
                        <span className="text-[10px] font-mono text-[var(--accent)]">{t.slug}</span>
                      </div>
                      <div className="text-[11px] text-[var(--muted)] font-mono mt-0.5">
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
            className="w-full h-10 rounded-xl border border-[var(--border)] bg-[var(--surface)] hover:bg-white/[0.06] text-white/80 text-xs font-semibold flex items-center justify-center gap-1.5"
          >
            <ShieldCheck className="w-4 h-4 text-[var(--accent)]" />
            Süper Admin Paneli
          </Link>
        </form>
      </div>
    </main>
  );
}

