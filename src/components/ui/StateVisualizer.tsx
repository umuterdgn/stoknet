import type { ReactNode } from "react";
import { AlertTriangle, PackageSearch } from "lucide-react";

/**
 * NEXA_DESIGN durum görselleri.
 * Yükleme, boş ve hata durumları her ekranda eksiksiz gösterilmelidir.
 */

export const LoadingSkeleton = () => (
  <div className="p-4 space-y-4 w-full" aria-hidden="true">
    <div className="h-8 w-1/3 skeleton-loader rounded-md" />
    <div className="h-64 w-full skeleton-loader rounded-xl" />
  </div>
);

interface SkeletonListProps {
  rows?: number;
}

export const SkeletonList = ({ rows = 4 }: SkeletonListProps) => (
  <div
    className="flex w-full flex-col gap-3 p-4"
    role="status"
    aria-label="Kayıtlar yükleniyor"
  >
    <div className="h-11 w-full skeleton-loader rounded-xl" />
    {Array.from({ length: rows }).map((_, index) => (
      <div key={index} className="space-y-2 rounded-2xl bg-[#141417] p-4">
        <div className="h-4 w-2/5 skeleton-loader rounded-md" />
        <div className="h-3 w-4/5 skeleton-loader rounded-md" />
        <div className="h-3 w-1/2 skeleton-loader rounded-md" />
      </div>
    ))}
  </div>
);

interface EmptyStateProps {
  title: string;
  description?: string;
  action?: ReactNode;
}

export const EmptyState = ({ title, description, action }: EmptyStateProps) => (
  <div className="flex w-full flex-col items-center justify-center rounded-2xl border border-white/[0.08] bg-[#141417] p-8 text-center">
    <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#0A84FF]/10">
      <PackageSearch className="h-7 w-7 text-[#0A84FF]" aria-hidden="true" />
    </div>
    <h2 className="text-base font-semibold text-white">{title}</h2>
    {description ? (
      <p className="mt-1 max-w-sm text-sm leading-relaxed text-[#8E8E93]">
        {description}
      </p>
    ) : null}
    {action ? <div className="mt-5">{action}</div> : null}
  </div>
);

interface ErrorStateProps {
  title: string;
  description?: string;
  action?: ReactNode;
}

export const ErrorState = ({ title, description, action }: ErrorStateProps) => (
  <div
    role="alert"
    className="flex w-full max-w-md flex-col items-center justify-center rounded-2xl border border-white/[0.08] bg-[#141417] p-8 text-center"
  >
    <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FF453A]/10">
      <AlertTriangle className="h-7 w-7 text-[#FF453A]" aria-hidden="true" />
    </div>
    <h1 className="text-base font-semibold text-white">{title}</h1>
    {description ? (
      <p className="mt-1 text-sm leading-relaxed text-[#8E8E93]">{description}</p>
    ) : null}
    {action ? <div className="mt-5">{action}</div> : null}
  </div>
);
