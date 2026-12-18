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
    <div className="min-h-screen bg-[#000000] text-white flex items-center justify-center">
      <ErrorState
        title="Sayfa yüklenemedi"
        description="Beklenmeyen bir hata oluştu. Sorun devam ederse sayfayı yenileyebilir veya tekrar deneyebilirsiniz."
        onRetry={reset}
      />
    </div>
  );
}
