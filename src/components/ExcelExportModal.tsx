"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  Share2,
  Eye,
  FolderOpen,
  X,
  FileSpreadsheet,
  ExternalLink,
  Loader2,
} from "lucide-react";
import type { ExcelExportResult } from "@/lib/barcode-utils";

interface CapacitorWindow extends Window {
  Capacitor?: {
    isNativePlatform?: () => boolean;
    isPluginAvailable?: (name: string) => boolean;
    Plugins?: {
      Filesystem?: {
        writeFile: (opts: {
          path: string;
          data: string;
          directory: string;
        }) => Promise<{ uri: string }>;
      };
      Share?: {
        share: (opts: {
          title?: string;
          text?: string;
          files?: string[];
          dialogTitle?: string;
        }) => Promise<unknown>;
      };
      FileOpener?: {
        open: (opts: {
          filePath: string;
          contentType?: string;
          openWithDefault?: boolean;
        }) => Promise<void>;
      };
    };
  };
}

const XLSX_MIME =
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const res = typeof reader.result === "string" ? reader.result : "";
      const commaIdx = res.indexOf(",");
      resolve(commaIdx >= 0 ? res.slice(commaIdx + 1) : res);
    };
    reader.onerror = () => reject(new Error("Dosya okunamadı"));
    reader.readAsDataURL(blob);
  });
}

interface ExcelExportModalProps {
  open: boolean;
  exportData: ExcelExportResult | null;
  initialReviewOpen?: boolean;
  onClose: () => void;
}

export function ExcelExportModal({
  open,
  exportData,
  initialReviewOpen = false,
  onClose,
}: ExcelExportModalProps) {
  const [showPreview, setShowPreview] = useState(initialReviewOpen);
  const [busyAction, setBusyAction] = useState<"open" | "share" | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  if (!open || !exportData) return null;

  const getCap = () => {
    if (typeof window === "undefined") return null;
    return (window as CapacitorWindow).Capacitor || null;
  };

  const writeNativeFile = async (): Promise<string | null> => {
    const cap = getCap();
    const fsPlugin = cap?.Plugins?.Filesystem;
    if (!fsPlugin) return null;
    const base64 = await blobToBase64(exportData.blob);
    const saved = await fsPlugin.writeFile({
      path: exportData.fileName,
      data: base64,
      directory: "CACHE",
    });
    return saved?.uri || null;
  };

  const triggerWebDownload = () => {
    const url = URL.createObjectURL(exportData.blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = exportData.fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  };

  /** İncele / Dosyayı Direkt Aç */
  const handleOpenFile = async () => {
    setBusyAction("open");
    setStatusMsg(null);
    try {
      const cap = getCap();
      const hasFs = Boolean(cap?.isPluginAvailable?.("Filesystem") && cap?.Plugins?.Filesystem);
      const hasOpener = Boolean(cap?.isPluginAvailable?.("FileOpener") && cap?.Plugins?.FileOpener);

      if (hasFs && hasOpener && cap?.Plugins?.FileOpener) {
        const uri = await writeNativeFile();
        if (uri) {
          await cap.Plugins.FileOpener.open({
            filePath: uri,
            contentType: XLSX_MIME,
            openWithDefault: true,
          });
          setStatusMsg("Excel dosyası telefonunuzdaki varsayılan uygulamada açıldı.");
          return;
        }
      }

      // Web veya eski APK fallback: dosyayı indir + ekranda tabloyu anında aç
      triggerWebDownload();
      setShowPreview(true);
      setStatusMsg(
        "Dosya İndirilenler klasörüne indirildi ve aşağıda açıldı. Telefondaki Excel uygulamasında direkt açmak için güncel APK sürümünü kurun."
      );
    } catch {
      triggerWebDownload();
      setShowPreview(true);
      setStatusMsg(
        "Telefonunuzda Excel/E-Tablolar uygulaması yüklü değilse aşağıdan tabloyu inceleyebilirsiniz."
      );
    } finally {
      setBusyAction(null);
    }
  };

  /** Paylaş — SADECE gerçek .xlsx dosyası paylaşır (asla düz yazı WhatsApp'a atmaz) */
  const handleShare = async () => {
    setBusyAction("share");
    setStatusMsg(null);
    try {
      const cap = getCap();
      const hasFs = Boolean(cap?.isPluginAvailable?.("Filesystem") && cap?.Plugins?.Filesystem);
      const hasShare = Boolean(cap?.isPluginAvailable?.("Share") && cap?.Plugins?.Share);

      // 1) Android Native Capacitor Share — gerçek .xlsx dosyası ekiyle sistem paylaşım menüsü
      if (hasFs && hasShare && cap?.Plugins?.Share) {
        const uri = await writeNativeFile();
        if (uri) {
          await cap.Plugins.Share.share({
            title: exportData.fileName,
            files: [uri],
            dialogTitle: "Excel Dosyasını Paylaş (.xlsx)",
          });
          setStatusMsg("Dosya paylaşım ekranı açıldı.");
          return;
        }
      }

      // 2) Modern Web Share API — gerçek .xlsx dosyası ekiyle paylaşım
      const nav = navigator as Navigator & {
        canShare?: (data: ShareData) => boolean;
      };
      if (nav.share && nav.canShare?.({ files: [exportData.file] })) {
        await nav.share({
          title: exportData.fileName,
          files: [exportData.file],
        });
        setStatusMsg("Dosya paylaşım ekranı açıldı.");
        return;
      }

      // 3) Doğrudan dosya paylaşımı desteklenmeyen eski APK / masaüstü: dosyayı indir ve net yönlendir
      triggerWebDownload();
      setStatusMsg(
        "Excel dosyası (.xlsx) İndirilenler klasörüne kaydedildi. WhatsApp'tan göndermek için güncel StokNet APK'sını kurabilir veya WhatsApp'ta Ataç (Belge) seçeneğinden bu dosyayı seçebilirsiniz."
      );
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") return;
      triggerWebDownload();
      setStatusMsg(
        "Excel dosyası (.xlsx) İndirilenler klasörüne kaydedildi."
      );
    } finally {
      setBusyAction(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-3">
      <div className="w-full max-w-lg bg-white rounded-3xl border border-slate-200 shadow-2xl overflow-hidden ios-modal-enter max-h-[90dvh] flex flex-col">
        {/* Header */}
        <div className="bg-emerald-700 text-white px-5 py-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-white/15 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-6 h-6 text-emerald-200" />
            </div>
            <div className="min-w-0">
              <h2 className="font-extrabold text-base leading-tight">
                Excel Dosyanız Hazır!
              </h2>
              <p className="text-xs text-emerald-100 truncate mt-0.5">
                {exportData.fileName} · {exportData.count} ürün · {exportData.createdAt}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Kapat"
            className="p-2 rounded-xl bg-white/15 hover:bg-white/25 text-white cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 sm:p-5 flex flex-col gap-3.5 overflow-y-auto">
          {/* Plain Turkish Location Helper */}
          <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3.5 flex items-start gap-3">
            <FolderOpen className="w-5 h-5 text-[#1e4b75] shrink-0 mt-0.5" />
            <div className="text-xs sm:text-sm text-slate-700 leading-relaxed">
              <strong className="text-slate-900">Nereye kaydedildi?</strong>
              <br />
              Telefonunuzda <strong>Dosyalarım → İndirilenler (Downloads)</strong> klasörüne
              kaydedildi. Aşağıdan <strong>İncele / Aç</strong> ile dosyayı doğrudan açabilir
              veya <strong>Dosyayı Paylaş</strong> ile `.xlsx` dosyasını WhatsApp/Mail&apos;den
              gönderebilirsiniz.
            </div>
          </div>

          {/* 3 Big Elder-Friendly Action Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <button
              type="button"
              disabled={busyAction !== null}
              onClick={() => void handleOpenFile()}
              className="h-12 px-4 rounded-2xl bg-[#1e4b75] hover:bg-[#173c5e] text-white font-extrabold text-sm inline-flex items-center justify-center gap-2 shadow-sm cursor-pointer disabled:opacity-60"
            >
              {busyAction === "open" ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <ExternalLink className="w-4 h-4" />
              )}
              İncele / Aç
            </button>

            <button
              type="button"
              disabled={busyAction !== null}
              onClick={() => void handleShare()}
              className="h-12 px-4 rounded-2xl bg-[#16a34a] hover:bg-[#15803d] text-white font-extrabold text-sm inline-flex items-center justify-center gap-2 shadow-sm cursor-pointer disabled:opacity-60"
            >
              {busyAction === "share" ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Share2 className="w-4 h-4" />
              )}
              Dosyayı Paylaş
            </button>

            <button
              type="button"
              onClick={() => setShowPreview((v) => !v)}
              className={`h-12 px-4 rounded-2xl font-extrabold text-sm inline-flex items-center justify-center gap-2 border cursor-pointer ${
                showPreview
                  ? "bg-slate-800 border-slate-800 text-white"
                  : "bg-white border-slate-300 text-slate-800 hover:bg-slate-50"
              }`}
            >
              <Eye className="w-4 h-4" />
              {showPreview ? "Tabloyu Gizle" : "Tablo Önizle"}
            </button>
          </div>

          {statusMsg && (
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs font-semibold text-emerald-800 leading-relaxed">
              {statusMsg}
            </div>
          )}

          {/* In-App Excel Table Preview (Gözden Geçir) */}
          {showPreview && (
            <div className="rounded-2xl border border-slate-200 overflow-hidden ios-screen-enter">
              <div className="bg-slate-100 px-3.5 py-2 flex items-center justify-between text-xs font-bold text-slate-700">
                <span className="inline-flex items-center gap-1.5">
                  <FileSpreadsheet className="w-4 h-4 text-emerald-700" />
                  Excel İçeriği Önizleme ({exportData.rows.length} satır)
                </span>
                <span className="text-[11px] text-slate-500">Sağa kaydırabilirsiniz →</span>
              </div>
              <div className="max-h-64 overflow-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead className="bg-slate-50 sticky top-0 border-b border-slate-200">
                    <tr>
                      <th className="py-2 px-2.5 font-extrabold text-slate-700">#</th>
                      <th className="py-2 px-2.5 font-extrabold text-slate-700">Barkod</th>
                      <th className="py-2 px-2.5 font-extrabold text-slate-700">Marka &amp; Ürün</th>
                      <th className="py-2 px-2.5 font-extrabold text-slate-700">Stok</th>
                      <th className="py-2 px-2.5 font-extrabold text-slate-700">Konum</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {exportData.rows.map((row, i) => (
                      <tr key={i} className="hover:bg-slate-50">
                        <td className="py-2 px-2.5 font-mono text-slate-500">
                          {row["Satır No"]}
                        </td>
                        <td className="py-2 px-2.5 font-mono text-slate-700 whitespace-nowrap">
                          {row["Barkod"]}
                        </td>
                        <td className="py-2 px-2.5 font-semibold text-slate-900 min-w-[140px]">
                          {row["Marka"]} {row["Ürün Adı"]}
                        </td>
                        <td className="py-2 px-2.5 font-extrabold text-[#1e4b75]">
                          {row["Stok"]}
                        </td>
                        <td className="py-2 px-2.5 text-slate-600 whitespace-nowrap">
                          {row["Konum (Reyon/Raf)"] || "-"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={onClose}
            className="w-full h-11 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm cursor-pointer"
          >
            Tamam, Kapat
          </button>
        </div>
      </div>
    </div>
  );
}
