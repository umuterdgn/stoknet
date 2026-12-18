import React from "react";
import { AlertCircle, PackageOpen } from "lucide-react";

/**
 * NEXA_DESIGN standart yükleme iskeleti.
 * Ana dashboard ve envanter listesi için ortak kullanılır.
 */
export const LoadingSkeleton = () => (
  <div className="p-4 space-y-4 w-full" role="status" aria-label="Yükleniyor">
    <div className="h-8 w-1/3 skeleton-loader rounded-md" />
    <div className="h-64 w-full skeleton-loader rounded-xl" />
    <span className="sr-only">İçerik yükleniyor…</span>
  </div>
);

/** Dashboard KPI kartları için iskelet. */
export const DashboardSkeleton = () => (
  <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 w-full" role="status" aria-label="Dashboard yükleniyor">
    {Array.from({ length: 6 }).map((_, index) => (
      <div key={index} className="h-28 skeleton-loader rounded-2xl" />
    ))}
    <span className="sr-only">Dashboard yükleniyor…</span>
  </div>
);

/** Envanter liste kartları için iskelet. */
export const InventoryListSkeleton = ({ rows = 3 }: { rows?: number }) => (
  <div className="flex flex-col gap-3 w-full" role="status" aria-label="Envanter yükleniyor">
    <div className="h-28 skeleton-loader rounded-2xl" />
    {Array.from({ length: rows }).map((_, index) => (
      <div key={index} className="h-32 skeleton-loader rounded-2xl" />
    ))}
    <span className="sr-only">Envanter listesi yükleniyor…</span>
  </div>
);

interface EmptyStateProps {
  title?: string;
  description?: string;
  action?: React.ReactNode;
}

/** NEXA_DESIGN uyumlu boş durum illüstrasyonu. */
export function EmptyState({
  title = "Henüz kayıt yok",
  description = "Görüntülenecek bir kayıt bulunamadı.",
  action,
}: EmptyStateProps) {
  return (
    <div className="bg-[#141417] rounded-2xl border border-white/[0.08] p-8 text-center flex flex-col items-center gap-3">
      <div className="w-14 h-14 rounded-2xl bg-[#0A84FF]/12 border border-[#0A84FF]/25 flex items-center justify-center text-[#0A84FF]">
        <PackageOpen className="w-7 h-7" />
      </div>
      <div>
        <p className="text-white font-semibold text-sm">{title}</p>
        <p className="text-[#8E8E93] text-xs mt-1 leading-relaxed">{description}</p>
      </div>
      {action}
    </div>
  );
}

interface ErrorStateProps {
  title?: string;
  description?: string;
  action?: React.ReactNode;
}

/** NEXA_DESIGN uyumlu hata durumu illüstrasyonu. */
export function ErrorState({
  title = "Bir şeyler ters gitti",
  description = "İşlem sırasında beklenmeyen bir hata oluştu.",
  action,
}: ErrorStateProps) {
  return (
    <div className="bg-[#141417] rounded-2xl border border-[#FF453A]/25 p-8 text-center flex flex-col items-center gap-3">
      <div className="w-14 h-14 rounded-2xl bg-[#FF453A]/12 border border-[#FF453A]/25 flex items-center justify-center text-[#FF453A]">
        <AlertCircle className="w-7 h-7" />
      </div>
      <div>
        <p className="text-white font-semibold text-sm">{title}</p>
        <p className="text-[#8E8E93] text-xs mt-1 leading-relaxed">{description}</p>
      </div>
      {action}
    </div>
  );
}
