"use client";

import React, { useState } from "react";
import {
  Crown,
  X,
  CheckCircle2,
  Send,
  Loader2,
  AlertCircle,
  Phone,
  Sparkles,
} from "lucide-react";

interface UpgradeAccountModalProps {
  open: boolean;
  tenantName: string;
  tenantSlug: string;
  userName: string;
  currentPlan: string;
  defaultContact?: string;
  recordCount: number;
  onClose: () => void;
}

const PLAN_OPTIONS = [
  {
    id: "Profesyonel",
    title: "Profesyonel Plan",
    desc: "Yüksek ürün limiti, çoklu personel, AI OCR & tam Google E-Tablo senkronu",
  },
  {
    id: "Kurumsal",
    title: "Kurumsal Plan",
    desc: "Sınırsız ürün, çoklu şube/depo haritası, öncelikli kurulum ve 7/24 destek",
  },
] as const;

export function UpgradeAccountModal({
  open,
  tenantName,
  tenantSlug,
  userName,
  currentPlan,
  defaultContact = "",
  recordCount,
  onClose,
}: UpgradeAccountModalProps) {
  const [requestedPlan, setRequestedPlan] = useState<string>("Profesyonel");
  const [contact, setContact] = useState(defaultContact);
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fallbackMailto, setFallbackMailto] = useState<string | null>(null);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setFallbackMailto(null);

    if (!contact.trim()) {
      setError("Lütfen size ulaşabileceğimiz telefon veya e-posta adresinizi yazın.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/upgrade-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tenantName,
          tenantSlug,
          userName,
          currentPlan,
          requestedPlan,
          contact: contact.trim(),
          note: note.trim(),
          recordCount,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        fallbackMailto?: string;
      };
      if (data.ok) {
        setSent(true);
      } else {
        setError(data.error || "Talep gönderilemedi.");
        if (data.fallbackMailto) setFallbackMailto(data.fallbackMailto);
      }
    } catch {
      const subject = encodeURIComponent(`StokNet Hesap Yükseltme Talebi — ${tenantName}`);
      const body = encodeURIComponent(
        `İşletme: ${tenantName} (${tenantSlug})\nKullanıcı: ${userName}\nİletişim: ${contact}\nİstenen Plan: ${requestedPlan}\nNot: ${note}`
      );
      setFallbackMailto(`mailto:ergnumut21@gmail.com?subject=${subject}&body=${body}`);
      setError("İnternet bağlantısı kontrol edilemedi; aşağıdaki butonla doğrudan mail gönderebilirsiniz.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-3 no-print">
      <div className="w-full max-w-md bg-white rounded-3xl border border-slate-200 shadow-2xl overflow-hidden ios-modal-enter max-h-[90dvh] flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#1e4b75] to-[#0f766e] text-white px-5 py-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-amber-400/20 border border-amber-300/40 flex items-center justify-center shrink-0">
              <Crown className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <h2 className="font-extrabold text-base leading-tight">Hesabı Yükselt</h2>
              <p className="text-xs text-white/80">
                {tenantName} · Mevcut: {currentPlan}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Kapat"
            className="p-2 rounded-xl bg-white/15 hover:bg-white/25 text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {sent ? (
          <div className="p-6 flex flex-col items-center text-center gap-3.5 ios-screen-enter">
            <div className="w-14 h-14 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-extrabold text-slate-900">
              Yükseltme Talebiniz Alındı!
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              <strong>{requestedPlan}</strong> paketi için talebiniz yetkilimize doğrudan e-posta
              olarak iletildi. En kısa sürede <strong>{contact}</strong> üzerinden sizinle
              iletişime geçeceğiz.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-1 w-full h-12 rounded-2xl bg-[#1e4b75] hover:bg-[#173c5e] text-white font-extrabold text-sm cursor-pointer"
            >
              Tamam, Uygulamaya Dön
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-5 flex flex-col gap-3.5 overflow-y-auto">
            <div className="rounded-2xl bg-amber-50 border border-amber-200 px-3.5 py-2.5 flex items-start gap-2.5 text-xs text-amber-900">
              <Sparkles className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <span>
                Daha yüksek ürün limiti, çoklu personel ve kurumsal destek için paketinizi
                yükseltin. Talebiniz anında yöneticimize iletilir.
              </span>
            </div>

            {/* Plan Picker */}
            <div className="flex flex-col gap-2">
              <label className="text-xs font-extrabold text-slate-700">
                Geçmek İstediğiniz Plan
              </label>
              {PLAN_OPTIONS.map((p) => {
                const active = requestedPlan === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setRequestedPlan(p.id)}
                    className={`w-full text-left p-3 rounded-2xl border-2 cursor-pointer transition-all ${
                      active
                        ? "border-[#1e4b75] bg-[#eef5fc]"
                        : "border-slate-200 bg-white hover:bg-slate-50"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-extrabold text-sm text-slate-900">{p.title}</span>
                      <span
                        className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                          active ? "border-[#1e4b75] bg-[#1e4b75]" : "border-slate-300"
                        }`}
                      >
                        {active && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mt-0.5 leading-snug">{p.desc}</p>
                  </button>
                );
              })}
            </div>

            {/* Contact */}
            <div>
              <label className="block text-xs font-extrabold text-slate-700 mb-1">
                Telefon Numaranız veya E-posta Adresiniz *
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  placeholder="05xx xxx xx xx veya ornek@firma.com"
                  className="w-full h-11 pl-10 pr-3 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#1e4b75]"
                />
              </div>
            </div>

            {/* Optional Note */}
            <div>
              <label className="block text-xs font-extrabold text-slate-700 mb-1">
                Kısa Not (İsteğe Bağlı)
              </label>
              <textarea
                rows={2}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Örn: 5 personel ve 10.000 ürün için fiyat bilgisi almak istiyorum..."
                className="w-full p-3 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#1e4b75] resize-none"
              />
            </div>

            {error && (
              <div className="rounded-xl bg-red-50 border border-red-200 px-3 py-2.5 text-xs text-red-700 font-semibold flex flex-col gap-2">
                <div className="flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
                {fallbackMailto && (
                  <a
                    href={fallbackMailto}
                    className="inline-flex items-center justify-center h-9 px-3 rounded-lg bg-red-600 text-white font-bold text-xs"
                  >
                    Mail Uygulamasıyla Gönder
                  </a>
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full h-12 rounded-2xl bg-[#16a34a] hover:bg-[#15803d] text-white font-extrabold text-sm inline-flex items-center justify-center gap-2 shadow-md cursor-pointer disabled:opacity-60"
            >
              {submitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
              {submitting ? "Gönderiliyor..." : "Hesabı Yükselt Talebi Gönder"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
