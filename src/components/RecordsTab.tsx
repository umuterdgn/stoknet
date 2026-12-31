"use client";

import React, { useMemo, useRef, useState } from "react";
import {
  Download,
  Upload,
  Tag,
  Pencil,
  Trash2,
  Search,
  MapPin,
  Plus,
  Minus,
  ScanBarcode,
  X,
  Eye,
  FileSpreadsheet,
} from "lucide-react";
import { formatLocationLabel, type ProductRecord } from "@/types/inventory";
import { formatPrice } from "@/lib/barcode-utils";
import { useAppPreferences } from "@/lib/theme-lang";
import { BarcodeScannerModal } from "@/components/BarcodeScannerModal";

interface RecordsTabProps {
  records: ProductRecord[];
  isDemoMode?: boolean;
  onDemoBlocked?: (reason: string) => void;
  onExportExcel: (filtered: ProductRecord[]) => void;
  onImportExcel: (file: File) => void;
  onPrintLabels: (items: ProductRecord[]) => void;
  onEditRecord: (record: ProductRecord) => void;
  onDeleteRecord: (record: ProductRecord) => void;
  onLocateProduct?: (record: ProductRecord) => void;
  onQuickAdjustStock?: (record: ProductRecord, delta: number, note?: string) => void;
  lastExcelSummary?: { fileName: string; count: number; createdAt: string } | null;
  onReviewLastExport?: () => void;
}

export function RecordsTab({
  records,
  isDemoMode = false,
  onDemoBlocked,
  onExportExcel,
  onImportExcel,
  onPrintLabels,
  onEditRecord,
  onDeleteRecord,
  onLocateProduct,
  onQuickAdjustStock,
  lastExcelSummary = null,
  onReviewLastExport,
}: RecordsTabProps) {
  const { t } = useAppPreferences();
  const [query, setQuery] = useState("");
  const [scannerOpen, setScannerOpen] = useState(false);
  const excelInputRef = useRef<HTMLInputElement | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLocaleLowerCase("tr-TR");
    const sorted = [...records].sort((a, b) => b.id - a.id);
    if (!q) return sorted;
    return sorted.filter((r) => {
      const loc = formatLocationLabel(r.konum);
      const hay = `${r.id} ${r.barkod} ${r.marka} ${r.urunAdi} ${r.olcu} ${r.kategori} ${r.urunGrubu} ${loc} ${r.kullanici}`.toLocaleLowerCase(
        "tr-TR"
      );
      return hay.includes(q);
    });
  }, [records, query]);

  return (
    <div className="flex flex-col gap-3 pb-24">
      <BarcodeScannerModal
        open={scannerOpen}
        title="Barkod Okut & Ürünü Bul"
        onDetected={(code) => setQuery(code)}
        onClose={() => setScannerOpen(false)}
      />

      <input
        ref={excelInputRef}
        type="file"
        accept=".xlsx,.xls,.csv"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          e.target.value = "";
          if (f) onImportExcel(f);
        }}
      />

      {/* Top Search + Barcode Scanner & Action Card */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-3 flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <div className="relative flex-1 min-w-0">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t("searchPlaceholder")}
              className="w-full h-11 pl-9 pr-8 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#1e4b75] focus:ring-2 focus:ring-[#1e4b75]/15"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Aramayı temizle"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setScannerOpen(true)}
            title="Barkod Okutarak Ara"
            aria-label="Barkod Okutarak Ara"
            className="h-11 px-3 rounded-xl bg-[#1e4b75] hover:bg-[#173c5e] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 active:scale-95 transition-all cursor-pointer shrink-0"
          >
            <ScanBarcode className="w-4 h-4" />
            <span className="hidden sm:inline">Barkod Okut</span>
          </button>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => {
              if (isDemoMode && onDemoBlocked) {
                onDemoBlocked("Excel dosyasından ürün yüklemek için ücretsiz hesabınızı oluşturun.");
                return;
              }
              excelInputRef.current?.click();
            }}
            className="h-10 px-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold inline-flex items-center justify-center gap-1 active:scale-95 transition-all cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5 text-[#1e4b75]" />
            {t("uploadExcel")}
          </button>

          <button
            type="button"
            onClick={() => onExportExcel(filtered)}
            className="h-10 px-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold inline-flex items-center justify-center gap-1 active:scale-95 transition-all cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-emerald-700" />
            {t("downloadExcel")}
          </button>

          <button
            type="button"
            onClick={() => onPrintLabels(filtered)}
            disabled={filtered.length === 0}
            className="h-10 px-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold inline-flex items-center justify-center gap-1 active:scale-95 transition-all cursor-pointer disabled:opacity-45"
          >
            <Tag className="w-3.5 h-3.5 text-amber-500" />
            {t("labelPdf")}
          </button>
        </div>

        {/* Son İndirme → Gözden Geçir Çubuğu */}
        {lastExcelSummary && onReviewLastExport && (
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0 text-xs text-emerald-900">
              <FileSpreadsheet className="w-4 h-4 text-emerald-700 shrink-0" />
              <span className="truncate font-semibold">
                Son İndirme: <strong>{lastExcelSummary.fileName}</strong> ({lastExcelSummary.count} ürün · {lastExcelSummary.createdAt})
              </span>
            </div>
            <button
              type="button"
              onClick={onReviewLastExport}
              className="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-extrabold inline-flex items-center gap-1 shrink-0 cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5" />
              Gözden Geçir
            </button>
          </div>
        )}
      </div>

      {/* Empty State */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200/90 p-8 text-center">
          <p className="text-slate-600 font-medium text-sm">
            {records.length === 0 ? t("noRecordsYet") : t("noMatchingRecords")}
          </p>
        </div>
      ) : (
        filtered.map((item) => (
          <div
            key={item.id}
            className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-3.5 flex flex-col gap-2"
          >
            {/* Top Badges Row: #39 | 2900000000322 | sistem | Konum | Kritik */}
            <div className="flex items-center flex-wrap gap-1.5">
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#1e4b75] text-white text-xs font-bold">
                #{item.id}
              </span>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-md bg-[#eef2ff] text-slate-800 font-mono text-sm font-medium tracking-tight">
                {item.barkod || "Barkodsuz"}
              </span>
              {item.barkodTipi === "sistem" && (
                <span className="text-xs text-slate-500 font-medium">sistem</span>
              )}
              {item.konum && (
                <button
                  type="button"
                  onClick={() => onLocateProduct?.(item)}
                  title="2D/3D Haritada Göster"
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 text-[11px] font-bold cursor-pointer"
                >
                  <MapPin className="w-3 h-3" />
                  {formatLocationLabel(item.konum)}
                </button>
              )}
              {(item.stok === 0 ||
                (item.minStok !== undefined && item.minStok > 0 && item.stok <= item.minStok)) && (
                <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-red-100 text-red-700 text-[11px] font-bold">
                  Kritik Stok
                </span>
              )}
            </div>

            {/* Product Title & Optional Photo */}
            <div className="flex items-start gap-3">
              {item.fotograf && (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={item.fotograf}
                  alt={item.urunAdi || item.marka}
                  className="w-12 h-12 rounded-xl object-cover border border-slate-200 shrink-0 mt-0.5"
                />
              )}
              <div className="flex-1 min-w-0">
                <div className="text-[15px] leading-snug text-slate-900">
                  <span className="font-bold">{item.marka || "Markasız"}</span>
                  {item.urunAdi ? ` ${item.urunAdi}` : ""}
                  {item.olcu ? ` (${item.olcu})` : ""}
                </div>

                {/* Stock, Category & Price Metadata */}
                <div className="text-xs text-slate-500 mt-1 leading-relaxed">
                  <span>
                    {t("stock")}: <strong className="text-slate-700">{item.stok}</strong>
                  </span>
                  {" · "}
                  <span>
                    {item.kategori || "-"} / {item.urunGrubu || "-"}
                  </span>
                  {" · "}
                  <span>
                    {t("buy")} {formatPrice(item.alisFiyati)}
                  </span>
                  {" · "}
                  <span>
                    {t("sell")} {formatPrice(item.satisFiyati)}
                  </span>
                </div>

                {/* User & Timestamp */}
                <div className="text-xs text-slate-400 mt-0.5">
                  {item.kullanici} · {item.olusturmaTarihi}
                </div>
              </div>
            </div>

            {/* Action Buttons Row */}
            <div className="flex items-center justify-between gap-2 pt-1 flex-wrap">
              {onQuickAdjustStock && (
                <div className="inline-flex items-center gap-1 bg-slate-50 border border-slate-200 rounded-xl p-0.5">
                  <button
                    type="button"
                    disabled={item.stok <= 0}
                    onClick={() => onQuickAdjustStock(item, -1, "Kayıtlardan hızlı çıkış")}
                    aria-label="Stok azalt"
                    className="w-7 h-7 rounded-lg bg-white hover:bg-red-50 hover:text-red-600 text-slate-700 flex items-center justify-center cursor-pointer disabled:opacity-35"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="px-2 font-mono text-xs font-extrabold text-slate-900">
                    {item.stok}
                  </span>
                  <button
                    type="button"
                    onClick={() => onQuickAdjustStock(item, 1, "Kayıtlardan hızlı giriş")}
                    aria-label="Stok artır"
                    className="w-7 h-7 rounded-lg bg-white hover:bg-emerald-50 hover:text-emerald-700 text-slate-700 flex items-center justify-center cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              <div className="flex items-center justify-end gap-2 ml-auto">
                <button
                  type="button"
                  onClick={() => onPrintLabels([item])}
                  className="h-9 px-3 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold inline-flex items-center gap-1.5 active:scale-95 transition-all cursor-pointer"
                >
                  <Tag className="w-3.5 h-3.5 text-amber-500" />
                  {t("label")}
                </button>

                <button
                  type="button"
                  onClick={() => onEditRecord(item)}
                  className="h-9 px-3 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold inline-flex items-center gap-1.5 active:scale-95 transition-all cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5 text-amber-500" />
                  {t("edit")}
                </button>

                <button
                  type="button"
                  onClick={() => onDeleteRecord(item)}
                  className="h-9 px-3 rounded-xl border border-red-200 bg-white hover:bg-red-50 text-red-600 text-xs font-semibold inline-flex items-center gap-1 active:scale-95 transition-all cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  {t("delete")}
                </button>
              </div>
            </div>
          </div>
        ))
      )}
    </div>
  );
}

