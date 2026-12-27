"use client";

import React, { useRef, useState } from "react";
import {
  Camera,
  Check,
  Image as ImageIcon,
  Loader2,
  Plus,
  RefreshCw,
  ScanBarcode,
  Sparkles,
  X,
} from "lucide-react";
import { LiveCameraBox, type LiveCameraHandle } from "@/components/LiveCameraBox";
import { compressImage } from "@/lib/barcode-utils";
import { countItemsInImage } from "@/actions/process-image";

function playBeep() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = 1046;
    gain.gain.value = 0.14;
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.09);
    setTimeout(() => ctx.close().catch(() => {}), 200);
  } catch {}
  try {
    if (typeof navigator !== "undefined" && "vibrate" in navigator) {
      navigator.vibrate(50);
    }
  } catch {}
}

interface StockAutoCountModalProps {
  open: boolean;
  initialTab: "visual" | "rapid";
  productHint?: string;
  onApplyExact: (count: number) => void;
  onAddCount: (delta: number) => void;
  onClose: () => void;
}

export function StockAutoCountModal({
  open,
  initialTab,
  productHint,
  onApplyExact,
  onAddCount,
  onClose,
}: StockAutoCountModalProps) {
  const [tab, setTab] = useState<"visual" | "rapid">(initialTab);
  const camRef = useRef<LiveCameraHandle | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  // Visual AI count state
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ adet: number; aciklama: string } | null>(null);
  const [error, setError] = useState("");

  // Rapid barcode +1 counter state
  const [rapidCount, setRapidCount] = useState(0);
  const [lastScanned, setLastScanned] = useState("");

  if (!open) return null;

  const analyzeImageForCount = async (rawDataUrl: string) => {
    setBusy(true);
    setError("");
    setResult(null);
    try {
      const compressed = await compressImage(rawDataUrl, 1440, 1080, 0.85);
      const res = await Promise.race([
        countItemsInImage(compressed, productHint),
        new Promise<{ success: false; adet: number; aciklama: string; error?: string }>((resolve) =>
          setTimeout(
            () =>
              resolve({
                success: false,
                adet: 0,
                aciklama: "",
                error: "Zaman aşımı, lütfen tekrar deneyin.",
              }),
            16000
          )
        ),
      ]);
      if (res.success && res.adet > 0) {
        playBeep();
        setResult({ adet: res.adet, aciklama: res.aciklama });
      } else {
        setError(res.error || "Fotoğrafta sayılacak ürün net seçilemedi. Daha net bir açıdan çekin.");
      }
    } catch {
      setError("Görsel sayım sırasında hata oluştu.");
    } finally {
      setBusy(false);
    }
  };

  const handleCaptureVisual = async () => {
    const frame = camRef.current?.captureFrame();
    if (!frame) {
      fileRef.current?.click();
      return;
    }
    await analyzeImageForCount(frame);
  };

  const handleFilePicked = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const raw = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = () => reject(new Error("Dosya okunamadı"));
      reader.readAsDataURL(file);
    }).catch(() => "");
    if (raw) await analyzeImageForCount(raw);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-3 no-print">
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFilePicked}
      />

      <div className="w-full max-w-sm bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92dvh]">
        {/* Header */}
        <div className="bg-[#1e4b75] text-white px-4 py-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-bold text-sm">
            <Sparkles className="w-4 h-4 text-amber-300" />
            <span>Otomatik Stok Sayım</span>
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

        {/* Mode Tabs */}
        <div className="grid grid-cols-2 bg-slate-100 p-1.5 gap-1 border-b border-slate-200">
          <button
            type="button"
            onClick={() => {
              setTab("visual");
              setError("");
            }}
            className={`h-9 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer ${
              tab === "visual"
                ? "bg-white text-[#1e4b75] shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <Camera className="w-3.5 h-3.5" />
            Kamerayla Say (AI)
          </button>
          <button
            type="button"
            onClick={() => {
              setTab("rapid");
              setError("");
            }}
            className={`h-9 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer ${
              tab === "rapid"
                ? "bg-white text-[#1e4b75] shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <ScanBarcode className="w-3.5 h-3.5" />
            Seri Barkod (+1)
          </button>
        </div>

        <div className="p-4 flex flex-col gap-3 overflow-y-auto">
          {/* TAB 1: VISUAL AI COUNTING */}
          {tab === "visual" && (
            <>
              <LiveCameraBox ref={camRef} mode="ocr" active={open && tab === "visual"} />

              <p className="text-xs text-slate-500 text-center leading-relaxed">
                Raftaki veya yığındaki ürünleri kadraja alıp çekin; yapay zeka görünen adetleri ~1
                saniyede saysın.
              </p>

              {error && (
                <div className="rounded-xl bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-700 font-medium text-center">
                  {error}
                </div>
              )}

              {result && (
                <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-3.5 flex flex-col gap-2.5 text-center">
                  <div className="text-3xl font-black text-emerald-700 font-mono">
                    {result.adet} <span className="text-sm font-bold">adet</span>
                  </div>
                  {result.aciklama && (
                    <p className="text-xs text-emerald-900 leading-snug">{result.aciklama}</p>
                  )}
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        onApplyExact(result.adet);
                        onClose();
                      }}
                      className="h-10 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <Check className="w-4 h-4" />
                      Stok = {result.adet}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onAddCount(result.adet);
                        onClose();
                      }}
                      className="h-10 rounded-xl bg-[#1e4b75] hover:bg-[#173c5e] text-white text-xs font-bold inline-flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      Ekle (+{result.adet})
                    </button>
                  </div>
                </div>
              )}

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleCaptureVisual}
                  className="flex-1 h-11 rounded-xl bg-[#1e4b75] hover:bg-[#173c5e] text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  {busy ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Camera className="w-4 h-4" />
                  )}
                  {busy ? "Sayılıyor..." : "Fotoğraf Çek & Say"}
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => fileRef.current?.click()}
                  title="Galeriden Seç"
                  className="w-11 h-11 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-emerald-600 flex items-center justify-center cursor-pointer shrink-0"
                >
                  <ImageIcon className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => camRef.current?.flipCamera()}
                  title="Kamerayı Çevir"
                  className="w-11 h-11 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-[#1e4b75] flex items-center justify-center cursor-pointer shrink-0"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
              </div>
            </>
          )}

          {/* TAB 2: RAPID BARCODE +1 BEEP COUNTER (100% FREE, OFFLINE, 0 ERROR) */}
          {tab === "rapid" && (
            <>
              <LiveCameraBox
                ref={camRef}
                mode="barcode"
                active={open && tab === "rapid"}
                onBarcodeDetected={(code) => {
                  playBeep();
                  setRapidCount((c) => c + 1);
                  setLastScanned(code);
                }}
              />

              <div className="rounded-2xl bg-[#eef5fc] border border-[#1e4b75]/20 p-3 text-center flex flex-col gap-1">
                <div className="text-xs font-bold text-[#1e4b75]">Sayılan Adet (Seri Okutma)</div>
                <div className="text-4xl font-black font-mono text-slate-900">{rapidCount}</div>
                {lastScanned ? (
                  <div className="text-[11px] font-mono text-emerald-700 font-semibold">
                    Son okunan: {lastScanned} ✓
                  </div>
                ) : (
                  <div className="text-[11px] text-slate-500">
                    Her barkod okutmada bip sesiyle +1 artar (%100 çevrimdışı)
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled={rapidCount === 0}
                  onClick={() => {
                    onApplyExact(rapidCount);
                    onClose();
                  }}
                  className="h-11 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center justify-center gap-1 cursor-pointer disabled:opacity-45"
                >
                  <Check className="w-4 h-4" />
                  Stok = {rapidCount}
                </button>
                <button
                  type="button"
                  disabled={rapidCount === 0}
                  onClick={() => {
                    onAddCount(rapidCount);
                    onClose();
                  }}
                  className="h-11 rounded-xl bg-[#1e4b75] hover:bg-[#173c5e] text-white text-xs font-bold inline-flex items-center justify-center gap-1 cursor-pointer disabled:opacity-45"
                >
                  <Plus className="w-4 h-4" />
                  Üstüne Ekle (+{rapidCount})
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
