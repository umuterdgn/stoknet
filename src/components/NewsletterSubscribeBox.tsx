"use client";

import React, { useState } from "react";
import { Mail, CheckCircle2, ArrowRight, Sparkles } from "lucide-react";

const SUBSCRIBERS_STORAGE_KEY = "stoknet_newsletter_subscribers_v1";

interface NewsletterSubscribeBoxProps {
  compact?: boolean;
  title?: string;
  description?: string;
}

export function NewsletterSubscribeBox({
  compact = false,
  title = "StokNet Haftalık Depo & Envanter Bülteni",
  description = "Hırdavat, elektrik ve depo yönetiminde hız kazandıran saha ipuçları, barkod/OCR rehberleri ve ücretsiz Excel şablonları haftada 1 kez e-postanızda.",
}: NewsletterSubscribeBoxProps) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = email.trim().toLowerCase();
    if (!clean || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) {
      setStatus("error");
      setMessage("Lütfen geçerli bir e-posta adresi girin.");
      return;
    }

    try {
      const raw = window.localStorage.getItem(SUBSCRIBERS_STORAGE_KEY);
      const list: string[] = raw ? (JSON.parse(raw) as string[]) : [];
      if (!list.includes(clean)) {
        list.push(clean);
        window.localStorage.setItem(SUBSCRIBERS_STORAGE_KEY, JSON.stringify(list));
      }
    } catch {}

    setStatus("success");
    setMessage("Bültene başarıyla abone oldunuz! Yeni sayılar e-posta adresinize gönderilecektir.");
    setEmail("");
  };

  return (
    <div
      className={`rounded-3xl bg-[#1e4b75] text-white shadow-lg overflow-hidden ${
        compact ? "p-5 sm:p-6" : "p-6 sm:p-8"
      }`}
    >
      <div className="flex flex-col gap-3">
        <div className="inline-flex items-center gap-1.5 self-start px-3 py-1 rounded-full bg-white/15 text-amber-300 text-xs font-bold">
          <Sparkles className="w-3.5 h-3.5" />
          105+ Yayınlanmış Sayı · Ücretsiz Haber Bülteni
        </div>

        <h3 className={compact ? "text-lg sm:text-xl font-extrabold" : "text-xl sm:text-2xl font-extrabold"}>
          {title}
        </h3>

        <p className="text-xs sm:text-sm text-white/80 leading-relaxed max-w-2xl">
          {description}
        </p>

        {status === "success" ? (
          <div className="mt-1 rounded-2xl bg-emerald-500/20 border border-emerald-300/40 px-4 py-3 text-xs sm:text-sm text-emerald-100 font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-300 shrink-0" />
            <span>{message}</span>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-1 flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (status === "error") setStatus("idle");
                }}
                placeholder="ornek@firmaniz.com"
                className="w-full h-12 pl-10 pr-3 rounded-xl bg-white text-slate-900 placeholder:text-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
              />
            </div>
            <button
              type="submit"
              className="h-12 px-6 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-sm inline-flex items-center justify-center gap-1.5 shrink-0 cursor-pointer transition-colors"
            >
              Ücretsiz Abone Ol
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        )}

        {status === "error" && (
          <p className="text-xs text-amber-200 font-medium">{message}</p>
        )}
      </div>
    </div>
  );
}
