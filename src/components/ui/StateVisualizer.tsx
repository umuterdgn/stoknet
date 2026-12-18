"use client";

import React from "react";
import { AlertCircle, Package, RefreshCw } from "lucide-react";

export const LoadingSkeleton = () => (
  <div className="p-4 space-y-4 w-full">
    <div className="h-8 w-1/3 skeleton-loader rounded-md" />
    <div className="h-64 w-full skeleton-loader rounded-xl" />
  </div>
);

export const InventoryListSkeleton = () => (
  <div
    className="flex flex-col gap-3 w-full"
    role="status"
    aria-live="polite"
    aria-label="Envanter listesi yükleniyor"
  >
    <div className="rounded-2xl border border-white/[0.08] bg-[#141417] p-3 flex flex-col gap-2">
      <div className="h-11 w-full skeleton-loader rounded-xl" />
      <div className="grid grid-cols-3 gap-2">
        <div className="h-10 skeleton-loader rounded-xl" />
        <div className="h-10 skeleton-loader rounded-xl" />
        <div className="h-10 skeleton-loader rounded-xl" />
      </div>
    </div>
    {Array.from({ length: 4 }).map((_, index) => (
      <div
        key={index}
        className="rounded-2xl border border-white/[0.08] bg-[#141417] p-4 flex flex-col gap-3"
      >
        <div className="flex items-center gap-2">
          <div className="h-5 w-12 skeleton-loader rounded-full" />
          <div className="h-5 w-32 skeleton-loader rounded-md" />
          <div className="h-5 w-16 skeleton-loader rounded-full" />
        </div>
        <div className="h-4 w-2/3 skeleton-loader rounded-md" />
        <div className="h-3 w-1/2 skeleton-loader rounded-md" />
      </div>
    ))}
    <span className="sr-only">Envanter kayıtları yükleniyor…</span>
  </div>
);

export const DashboardSkeleton = () => (
  <div
    className="flex flex-col gap-4 w-full"
    role="status"
    aria-live="polite"
    aria-label="Yönetim paneli yükleniyor"
  >
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {Array.from({ length: 4 }).map((_, index) => (
        <div
          key={index}
          className="rounded-2xl border border-white/[0.08] bg-[#141417] p-4 flex flex-col gap-3"
        >
          <div className="h-4 w-24 skeleton-loader rounded-md" />
          <div className="h-8 w-16 skeleton-loader rounded-lg" />
        </div>
      ))}
    </div>
    <div className="rounded-2xl border border-white/[0.08] bg-[#141417] p-4 flex flex-col gap-3">
      <div className="h-5 w-40 skeleton-loader rounded-md" />
      {Array.from({ length: 5 }).map((_, index) => (
        <div key={index} className="h-12 w-full skeleton-loader rounded-xl" />
      ))}
    </div>
    <span className="sr-only">Yönetim paneli verileri yükleniyor…</span>
  </div>
);

interface EmptyStateProps {
  title: string;
  description?: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
  compact?: boolean;
}

export function EmptyState({
  title,
  description,
  icon,
  action,
  compact = false,
}: EmptyStateProps) {
  return (
    <div
      className={`rounded-2xl border border-white/[0.08] bg-[#141417] flex flex-col items-center justify-center text-center ${
        compact ? "p-5 gap-2" : "p-8 gap-3"
      }`}
    >
      <div
        className={`relative flex items-center justify-center rounded-2xl bg-[#0A84FF]/10 text-[#0A84FF] border border-[#0A84FF]/20 ${
          compact ? "w-11 h-11" : "w-14 h-14"
        }`}
      >
        <span
          aria-hidden="true"
          className="absolute inset-0 rounded-2xl bg-[#0A84FF]/10 blur-md"
        />
        <span className="relative flex items-center justify-center">
          {icon || <Package className={compact ? "w-5 h-5" : "w-6 h-6"} />}
        </span>
      </div>
      <div className="flex flex-col gap-1">
        <p className="text-sm font-semibold text-white">{title}</p>
        {description && (
          <p className="text-xs text-[#8E8E93] leading-relaxed max-w-xs">{description}</p>
        )}
      </div>
      {action}
    </div>
  );
}

interface ErrorStateProps {
  title?: string;
  description?: string;
  onRetry?: () => void;
}

export function ErrorState({
  title = "Bir şeyler ters gitti",
  description = "Bu ekran yüklenirken beklenmeyen bir hata oluştu. Lütfen tekrar deneyin.",
  onRetry,
}: ErrorStateProps) {
  return (
    <div className="min-h-[70vh] flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl border border-white/[0.08] bg-[#141417] p-6 flex flex-col items-center text-center gap-3">
        <div className="w-14 h-14 rounded-2xl bg-[#FF453A]/10 border border-[#FF453A]/25 text-[#FF453A] flex items-center justify-center">
          <AlertCircle className="w-7 h-7" />
        </div>
        <h1 className="text-lg font-bold text-white">{title}</h1>
        <p className="text-sm text-[#8E8E93] leading-relaxed">{description}</p>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="mt-2 min-h-11 px-4 rounded-xl bg-[#0A84FF] hover:bg-[#0070E0] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 active:scale-[0.99] transition-all cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            Tekrar Dene
          </button>
        )}
      </div>
    </div>
  );
}
