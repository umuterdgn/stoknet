"use client";

import { useEffect } from "react";
import { ErrorState } from "@/components/ui/StateVisualizer";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("StokNet uygulama hatası:", error);
  }, [error]);

  return (
    <main className="min-h-dvh bg-[#000000] text-white flex items-center justify-center p-4">
      <ErrorState
        title="Beklenmeyen bir hata oluştu"
        description={error.message || "Sayfa yüklenirken bir sorun oluştu. Lütfen tekrar deneyin."}
        onRetry={reset}
      />
    </main>
  );
}
