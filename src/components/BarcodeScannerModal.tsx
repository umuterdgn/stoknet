"use client";

import React, { useRef, useState } from "react";
import { Camera, Loader2, RefreshCw, ScanBarcode, X } from "lucide-react";
import { LiveCameraBox, type LiveCameraHandle } from "@/components/LiveCameraBox";
import { compressImage } from "@/lib/barcode-utils";
import { scanBarcodeLocally } from "@/lib/local-ocr";
import { readBarcodeFromImage } from "@/actions/process-image";

interface BarcodeScannerModalProps {
  open: boolean;
  title?: string;
  onDetected: (code: string) => void;
  onClose: () => void;
}

export function BarcodeScannerModal({
  open,
  title = "Barkod Okut & Ara",
  onDetected,
  onClose,
}: BarcodeScannerModalProps) {
  const camRef = useRef<LiveCameraHandle | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  if (!open) return null;

  const handleCaptureRead = async () => {
    const frame = camRef.current?.captureFrame();
    if (!frame) {
      setError("Kamera görüntüsü alınamadı. Lütfen kamera iznini kontrol edin.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const compressed = await compressImage(frame, 800, 600, 0.72);
      let code = await scanBarcodeLocally(compressed);
      if (!code) {
        try {
          const aiRes = await Promise.race([
            readBarcodeFromImage(compressed),
            new Promise<{ success: boolean; barkod: string }>((resolve) =>
              setTimeout(() => resolve({ success: false, barkod: "" }), 9000)
            ),
          ]);
          if (aiRes.success && aiRes.barkod) code = aiRes.barkod;
        } catch {}
      }
      if (code) {
        onDetected(code);
        onClose();
      } else {
        setError("Barkod net okunamadı, lütfen barkodu yeşil çerçeveye yaklaştırıp tekrar deneyin.");
      }
    } catch {
      setError("Barkod okuma sırasında hata oluştu.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-3 no-print">
      <div className="w-full max-w-sm bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col">
        <div className="bg-[#1e4b75] text-white px-4 py-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-bold text-sm">
            <ScanBarcode className="w-4 h-4 text-amber-300" />
            <span>{title}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Kapat"
            className="p-1 rounded-lg hover:bg-white/15 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 flex flex-col gap-3">
          <LiveCameraBox
            ref={camRef}
            mode="barcode"
            active={open}
            onBarcodeDetected={(code) => {
              onDetected(code);
              onClose();
            }}
          />

          <p className="text-xs text-slate-500 text-center">
            Barkodu kameraya tutun — otomatik algılar veya alttaki butonla fotoğraf çekip okutun.
          </p>

          {error && (
            <div className="rounded-xl bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-700 font-medium text-center">
              {error}
            </div>
          )}

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={handleCaptureRead}
              className="flex-1 h-11 rounded-xl bg-[#1e4b75] hover:bg-[#173c5e] text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Camera className="w-4 h-4" />}
              {busy ? "Okunuyor..." : "Fotoğraf Çek & Oku"}
            </button>

            <button
              type="button"
              onClick={() => camRef.current?.flipCamera()}
              aria-label="Kamerayı çevir"
              className="w-11 h-11 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-[#1e4b75] flex items-center justify-center cursor-pointer shrink-0"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
