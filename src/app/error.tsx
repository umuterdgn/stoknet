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
    <main className="min-h-dvh bg-[#000000] flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <ErrorState
          title="Sayfa yüklenemedi"
          description="Beklenmeyen bir hata oluştu. Lütfen tekrar deneyin."
          action={
            <button
              type="button"
              onClick={reset}
              className="h-11 px-5 rounded-xl bg-[#0A84FF] hover:bg-[#0070E0] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              Tekrar Dene
            </button>
          }
        />
        {error.digest && (
          <p className="text-[11px] text-[#8E8E93] text-center mt-3 font-mono">
            Hata kodu: {error.digest}
          </p>
        )}
      </div>
    </main>
  );
}
