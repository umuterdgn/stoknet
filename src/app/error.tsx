"use client";

import React from "react";
import { ErrorState } from "@/components/StateVisualizer";

export default function Error({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="min-h-dvh bg-[var(--background)] text-white flex items-center justify-center p-4">
      <ErrorState
        title="Beklenmeyen bir hata oluştu"
        description="Uygulama yüklenirken bir sorun meydana geldi. Lütfen işlemi tekrar deneyin veya sayfayı yenileyin."
        onRetry={reset}
      />
    </main>
  );
}
