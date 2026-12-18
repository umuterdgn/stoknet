"use client";

import { useEffect } from "react";
import { RotateCcw } from "lucide-react";
import { ErrorState } from "@/components/ui/StateVisualizer";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Beklenmeyen bir uygulama hatası oluştu:", error);
  }, [error]);

  return (
    <main className="flex min-h-dvh items-center justify-center bg-[#000000] p-6">
      <ErrorState
        title="Bir sorun oluştu"
        description="Sayfa yüklenirken beklenmeyen bir hata meydana geldi. Lütfen tekrar deneyin."
        action={
          <button
            type="button"
            onClick={reset}
            className="inline-flex h-11 min-w-[44px] items-center justify-center gap-2 rounded-xl bg-[#0A84FF] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#0070D4] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0A84FF]/60 active:scale-[0.99]"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Tekrar Dene
          </button>
        }
      />
    </main>
  );
}
