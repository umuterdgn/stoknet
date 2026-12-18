"use client";

import React from "react";
import { AlertTriangle, Inbox, RefreshCw } from "lucide-react";

export function Skeleton({ className = "" }: { className?: string }) {
  return <div aria-hidden="true" className={`skeleton-loader ${className}`} />;
}

export function LoadingSkeleton({
  rows = 3,
  label = "İçerik yükleniyor...",
}: {
  rows?: number;
  label?: string;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={label}
      className="w-full max-w-xl mx-auto p-4 space-y-4"
    >
      <div className="h-8 w-1/3 skeleton-loader rounded-md" />
      <div className="h-40 w-full skeleton-loader rounded-2xl" />
      <div className="space-y-2.5">
        {Array.from({ length: rows }).map((_, index) => (
          <div
            key={index}
            className="rounded-2xl border border-white/[0.08] bg-[#141417] p-4 space-y-2.5"
          >
            <div className="h-4 w-2/3 skeleton-loader rounded-md" />
            <div className="h-3 w-1/2 skeleton-loader rounded-md" />
          </div>
        ))}
      </div>
      <span className="sr-only">{label}</span>
    </div>
  );
}

export function EmptyState({
  title = "Henüz kayıt yok",
  description,
  actionLabel,
  onAction,
}: {
  title?: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center text-center gap-3 px-5 py-10 rounded-2xl border border-white/[0.08] bg-[#141417]">
      <div className="w-14 h-14 rounded-2xl bg-[#0A84FF]/15 border border-[#0A84FF]/30 text-[#0A84FF] flex items-center justify-center">
        <Inbox className="w-7 h-7" aria-hidden="true" />
      </div>
      <div>
        <p className="text-sm font-semibold text-white">{title}</p>
        {description && (
          <p className="text-xs text-[#8E8E93] leading-relaxed mt-1 max-w-xs">{description}</p>
        )}
      </div>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-1 min-h-11 px-4 rounded-xl bg-[#0A84FF] hover:bg-[#0070E0] text-white text-sm font-semibold active:scale-[0.99] transition-all cursor-pointer"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}

export function ErrorState({
  title = "Bir sorun oluştu",
  description = "İşlem sırasında beklenmeyen bir hata meydana geldi. Lütfen tekrar deneyin.",
  onRetry,
  retryLabel = "Tekrar Dene",
}: {
  title?: string;
  description?: string;
  onRetry?: () => void;
  retryLabel?: string;
}) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center text-center gap-3 px-5 py-10 rounded-2xl border border-white/[0.08] bg-[#141417] max-w-md w-full"
    >
      <div className="w-14 h-14 rounded-2xl bg-[#FF453A]/15 border border-[#FF453A]/30 text-[#FF453A] flex items-center justify-center">
        <AlertTriangle className="w-7 h-7" aria-hidden="true" />
      </div>
      <div>
        <h2 className="text-base font-bold text-white">{title}</h2>
        {description && (
          <p className="text-xs text-[#8E8E93] leading-relaxed mt-1.5">{description}</p>
        )}
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-1 min-h-11 px-4 rounded-xl bg-[#0A84FF] hover:bg-[#0070E0] text-white text-sm font-semibold inline-flex items-center gap-2 active:scale-[0.99] transition-all cursor-pointer"
        >
          <RefreshCw className="w-4 h-4" aria-hidden="true" />
          {retryLabel}
        </button>
      )}
    </div>
  );
}
