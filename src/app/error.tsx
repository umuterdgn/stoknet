"use client";

import React from "react";
import Link from "next/link";
import { ErrorState } from "@/components/ui/StateVisualizer";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const detail = error?.message
    ? `Hata ayrıntısı: ${error.message}`
    : "İşlem sırasında beklenmeyen bir hata oluştu. Lütfen tekrar deneyin.";

  return (
    <div className="min-h-dvh bg-black text-white flex items-center justify-center p-4">
      <div className="w-full max-w-md flex flex-col items-center gap-4">
        <ErrorState
          title="Beklenmeyen Bir Hata Oluştu"
          description={detail}
          onRetry={reset}
          retryLabel="Tekrar Dene"
        />
        <Link
          href="/"
          className="h-11 px-4 rounded-xl border border-white/[0.12] bg-[#141417] hover:bg-white/[0.06] text-white text-xs font-semibold inline-flex items-center justify-center transition-all"
        >
          Ana Sayfaya Dön
        </Link>
      </div>
    </div>
  );
}
