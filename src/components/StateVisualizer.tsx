"use client";

import React from "react";
import { AlertTriangle, Inbox, RefreshCw } from "lucide-react";

export const LoadingSkeleton = () => (
  <div className="p-4 space-y-4 w-full" role="status" aria-label="Yükleniyor">
    <div className="h-8 w-1/3 skeleton-loader rounded-md" />
    <div className="h-64 w-full skeleton-loader rounded-xl" />
  </div>
);

export function DashboardSkeleton() {
  return (
    <div
      className="w-full max-w-xl mx-auto p-4 space-y-4"
      role="status"
      aria-label="Panel yükleniyor"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="h-7 w-32 skeleton-loader rounded-lg" />
        <div className="h-7 w-24 skeleton-loader rounded-full" />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="h-24 skeleton-loader rounded-2xl" />
        <div className="h-24 skeleton-loader rounded-2xl" />
      </div>
      <div className="h-10 w-full skeleton-loader rounded-xl" />
      <div className="h-48 w-full skeleton-loader rounded-2xl" />
      <div className="space-y-3">
        <div className="h-20 w-full skeleton-loader rounded-2xl" />
        <div className="h-20 w-full skeleton-loader rounded-2xl" />
      </div>
      <span className="sr-only">İçerik yükleniyor...</span>
    </div>
  );
}

export function InventoryListSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div
      className="flex flex-col gap-3"
      role="status"
      aria-label="Envanter listesi yükleniyor"
    >
      <div className="h-28 w-full skeleton-loader rounded-2xl" />
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="p-4 space-y-3 bg-[var(--surface)] rounded-2xl border border-white/[0.08]">
          <div className="flex items-center gap-2">
            <div className="h-5 w-14 skeleton-loader rounded-full" />
            <div className="h-5 w-36 skeleton-loader rounded-md" />
          </div>
          <div className="h-5 w-3/4 skeleton-loader rounded-md" />
          <div className="h-4 w-1/2 skeleton-loader rounded-md" />
          <div className="flex items-center justify-end gap-2 pt-1">
            <div className="h-9 w-20 skeleton-loader rounded-xl" />
            <div className="h-9 w-20 skeleton-loader rounded-xl" />
            <div className="h-9 w-16 skeleton-loader rounded-xl" />
          </div>
        </div>
      ))}
      <span className="sr-only">Envanter kayıtları yükleniyor...</span>
    </div>
  );
}

interface EmptyStateProps {
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  compact?: boolean;
}

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
  compact = false,
}: EmptyStateProps) {
  return (
    <div
      className={`flex flex-col items-center justify-center text-center bg-[var(--surface)] rounded-2xl border border-white/[0.08] ${
        compact ? "p-5 gap-2" : "p-8 gap-3"
      }`}
    >
      <div className="w-14 h-14 rounded-2xl bg-[var(--accent)]/15 border border-[var(--accent)]/25 flex items-center justify-center text-[var(--accent)]">
        <Inbox className="w-7 h-7" />
      </div>
      <p className="text-white font-semibold text-sm">{title}</p>
      {description && (
        <p className="text-[var(--muted)] text-xs leading-relaxed max-w-xs">{description}</p>
      )}
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-1 h-11 px-4 rounded-xl bg-[var(--accent)] hover:bg-[#0A84FF]/85 text-white text-xs font-bold transition-all active:scale-95 cursor-pointer"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}

interface ErrorStateProps {
  title?: string;
  description?: string;
  onRetry?: () => void;
}

export function ErrorState({
  title = "Bir hata oluştu",
  description = "İşlem sırasında beklenmeyen bir hata oluştu. Lütfen tekrar deneyin.",
  onRetry,
}: ErrorStateProps) {
  return (
    <div className="flex flex-col items-center justify-center text-center bg-[var(--surface)] rounded-2xl border border-white/[0.08] p-8 gap-3 max-w-md w-full mx-auto">
      <div className="w-16 h-16 rounded-2xl bg-[var(--accent)]/15 border border-[var(--accent)]/25 flex items-center justify-center text-[var(--accent)]">
        <AlertTriangle className="w-8 h-8" />
      </div>
      <h1 className="text-white font-bold text-lg">{title}</h1>
      <p className="text-[var(--muted)] text-sm leading-relaxed">{description}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-2 h-11 px-5 rounded-xl bg-[var(--accent)] hover:bg-[#0A84FF]/85 text-white text-sm font-bold inline-flex items-center justify-center gap-2 transition-all active:scale-95 cursor-pointer"
        >
          <RefreshCw className="w-4 h-4" />
          Tekrar Dene
        </button>
      )}
    </div>
  );
}
