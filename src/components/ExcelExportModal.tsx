"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  Share2,
  Eye,
  FolderOpen,
  X,
  FileSpreadsheet,
  Download,
} from "lucide-react";
import type { ExcelExportResult } from "@/lib/barcode-utils";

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
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  if (!open || !exportData) return null;

  const handleOpenOrDownload = () => {
    const url = URL.createObjectURL(exportData.blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = exportData.fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    setStatusMsg("Dosya tekrar indirildi (Telefon > Dosyalarım > İndirilenler).");
  };

  const handleShare = async () => {
    setStatusMsg(null);
    try {
      const nav = navigator as Navigator & {
        canShare?: (data: ShareData) => boolean;
      };
      if (nav.share && (!nav.canShare || nav.canShare({ files: [exportData.file] }))) {
        await nav.share({
          title: "StokNet Excel Listesi",
          text: `${exportData.fileName} (${exportData.count} ürün)`,
          files: [exportData.file],
        });
        setStatusMsg("Paylaşım ekranı açıldı.");
        return;
      }
      handleOpenOrDownload();
      setStatusMsg(
        "Bu tarayıcı doğrudan dosya paylaşımını desteklemiyor; dosya tekrar indirildi."
      );
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") return;
      handleOpenOrDownload();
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
              kaydedildi. Dilerseniz aşağıdaki tuşlardan hemen WhatsApp ile paylaşabilir veya
              ekranda inceleyebilirsiniz.
            </div>
          </div>

          {/* 3 Big Elder-Friendly Action Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <button
              type="button"
              onClick={handleShare}
              className="h-12 px-4 rounded-2xl bg-[#16a34a] hover:bg-[#15803d] text-white font-extrabold text-sm inline-flex items-center justify-center gap-2 shadow-sm cursor-pointer"
            >
              <Share2 className="w-4 h-4" />
              Paylaş
            </button>

            <button
              type="button"
              onClick={() => setShowPreview((v) => !v)}
              className={`h-12 px-4 rounded-2xl font-extrabold text-sm inline-flex items-center justify-center gap-2 border cursor-pointer ${
                showPreview
                  ? "bg-[#1e4b75] border-[#1e4b75] text-white"
                  : "bg-[#eef5fc] border-[#1e4b75]/30 text-[#1e4b75] hover:bg-[#e1effb]"
              }`}
            >
              <Eye className="w-4 h-4" />
              {showPreview ? "Önizlemeyi Gizle" : "İncele"}
            </button>

            <button
              type="button"
              onClick={handleOpenOrDownload}
              className="h-12 px-4 rounded-2xl bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 font-extrabold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Download className="w-4 h-4 text-[#1e4b75]" />
              Aç / İndir
            </button>
          </div>

          {statusMsg && (
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs font-semibold text-emerald-800">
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
