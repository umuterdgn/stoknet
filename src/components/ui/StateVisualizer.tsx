"use client";

import React from "react";
import { AlertTriangle, Inbox, RefreshCw } from "lucide-react";

interface SkeletonProps {
  className?: string;
}

export const Skeleton = ({ className = "" }: SkeletonProps) => (
  <div aria-hidden="true" className={`skeleton-loader ${className}`} />
);

export const LoadingSkeleton = () => (
  <div className="p-4 space-y-4 w-full" role="status" aria-label="İçerik yükleniyor">
    <div className="h-8 w-1/3 skeleton-loader rounded-md" />
    <div className="h-64 w-full skeleton-loader rounded-xl" />
    <span className="sr-only">İçerik yükleniyor...</span>
  </div>
);

export const DashboardSkeleton = () => (
  <div
    className="min-h-dvh w-full max-w-xl mx-auto p-4 space-y-4"
    role="status"
    aria-label="Panel yükleniyor"
  >
    <div className="flex items-center justify-between gap-3">
      <div className="h-9 w-32 skeleton-loader rounded-xl" />
      <div className="h-9 w-24 skeleton-loader rounded-full" />
    </div>
    <div className="h-2 w-full skeleton-loader rounded-full" />
    <div className="h-14 w-full skeleton-loader rounded-2xl" />
    <div className="h-40 w-full skeleton-loader rounded-2xl" />
    <div className="h-12 w-full skeleton-loader rounded-xl" />
    <div className="h-11 w-full skeleton-loader rounded-xl" />
    <div className="grid grid-cols-2 gap-2">
      <div className="h-11 skeleton-loader rounded-xl" />
      <div className="h-11 skeleton-loader rounded-xl" />
    </div>
    <span className="sr-only">Panel yükleniyor...</span>
  </div>
);

export const RecordsSkeleton = () => (
  <div className="flex flex-col gap-3" role="status" aria-label="Envanter listesi yükleniyor">
    <div className="bg-[#141417] rounded-2xl border border-white/[0.08] p-3 flex flex-col gap-2">
      <div className="h-11 w-full skeleton-loader rounded-xl" />
      <div className="grid grid-cols-3 gap-2">
        <div className="h-10 skeleton-loader rounded-xl" />
        <div className="h-10 skeleton-loader rounded-xl" />
        <div className="h-10 skeleton-loader rounded-xl" />
      </div>
    </div>
    {[0, 1, 2].map((item) => (
      <div
        key={item}
        className="bg-[#141417] rounded-2xl border border-white/[0.08] p-3.5 flex flex-col gap-2.5"
      >
        <div className="flex items-center gap-2">
          <div className="h-6 w-14 skeleton-loader rounded-full" />
          <div className="h-6 w-36 skeleton-loader rounded-md" />
        </div>
        <div className="h-4 w-2/3 skeleton-loader rounded-md" />
        <div className="h-3 w-1/2 skeleton-loader rounded-md" />
        <div className="flex justify-end gap-2 pt-1">
          <div className="h-9 w-20 skeleton-loader rounded-xl" />
          <div className="h-9 w-24 skeleton-loader rounded-xl" />
        </div>
      </div>
    ))}
    <span className="sr-only">Envanter listesi yükleniyor...</span>
  </div>
);

interface EmptyStateProps {
  title?: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export const EmptyState = ({
  title = "Henüz kayıt yok",
  description = "Başlamak için ilk ürününüzü ekleyin veya arama kriterlerinizi değiştirin.",
  actionLabel,
  onAction,
}: EmptyStateProps) => (
  <div className="bg-[#141417] rounded-2xl border border-white/[0.08] p-8 text-center flex flex-col items-center gap-3">
    <div className="relative w-20 h-20 rounded-2xl bg-[#0A84FF]/10 border border-[#0A84FF]/25 flex items-center justify-center text-[#0A84FF]">
      <Inbox className="w-9 h-9" aria-hidden="true" />
      <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-[#0A84FF] shadow-[0_0_0_4px_rgba(10,132,255,0.18)]" />
    </div>
    <div className="space-y-1">
      <p className="text-white font-semibold text-sm">{title}</p>
      <p className="text-[#8E8E93] text-xs leading-relaxed max-w-xs mx-auto">{description}</p>
    </div>
    {actionLabel && onAction && (
      <button
        type="button"
        onClick={onAction}
        className="mt-1 h-11 px-4 rounded-xl bg-[#0A84FF] hover:bg-[#0070E0] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 active:scale-95 transition-all cursor-pointer"
      >
        {actionLabel}
      </button>
    )}
  </div>
);

interface ErrorStateProps {
  title?: string;
  description?: string;
  onRetry?: () => void;
  retryLabel?: string;
}

export const ErrorState = ({
  title = "Bir şeyler ters gitti",
  description = "İşlem sırasında beklenmeyen bir hata oluştu. Lütfen tekrar deneyin.",
  onRetry,
  retryLabel = "Tekrar Dene",
}: ErrorStateProps) => (
  <div className="bg-[#141417] rounded-2xl border border-[#FF453A]/25 p-6 text-center flex flex-col items-center gap-3 w-full max-w-md mx-auto">
    <div className="w-16 h-16 rounded-2xl bg-[#FF453A]/10 border border-[#FF453A]/25 flex items-center justify-center text-[#FF453A]">
      <AlertTriangle className="w-8 h-8" aria-hidden="true" />
    </div>
    <h1 className="text-white font-bold text-lg">{title}</h1>
    <p className="text-[#8E8E93] text-sm leading-relaxed">{description}</p>
    {onRetry && (
      <button
        type="button"
        onClick={onRetry}
        className="mt-1 h-12 px-5 rounded-xl bg-[#0A84FF] hover:bg-[#0070E0] text-white text-sm font-bold inline-flex items-center justify-center gap-2 active:scale-[0.99] transition-all cursor-pointer"
      >
        <RefreshCw className="w-4 h-4" />
        {retryLabel}
      </button>
    )}
  </div>
);
