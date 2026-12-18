"use client";

import React, { useMemo, useRef, useState } from "react";
import { Download, Upload, Tag, Pencil, Trash2, Search } from "lucide-react";
import type { ProductRecord } from "@/types/inventory";
import { formatPrice } from "@/lib/barcode-utils";
import { EmptyState } from "@/components/ui/StateVisualizer";

interface RecordsTabProps {
  records: ProductRecord[];
  onExportExcel: (filtered: ProductRecord[]) => void;
  onImportExcel: (file: File) => void;
  onPrintLabels: (items: ProductRecord[]) => void;
  onEditRecord: (record: ProductRecord) => void;
  onDeleteRecord: (record: ProductRecord) => void;
  onGoToEntry?: () => void;
}

export function RecordsTab({
  records,
  onExportExcel,
  onImportExcel,
  onPrintLabels,
  onEditRecord,
  onDeleteRecord,
  onGoToEntry,
}: RecordsTabProps) {
  const [query, setQuery] = useState("");
  const excelInputRef = useRef<HTMLInputElement | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLocaleLowerCase("tr-TR");
    const sorted = [...records].sort((a, b) => b.id - a.id);
    if (!q) return sorted;
    return sorted.filter((r) => {
      const hay = `${r.id} ${r.barkod} ${r.marka} ${r.urunAdi} ${r.olcu} ${r.kategori} ${r.urunGrubu} ${r.kullanici}`.toLocaleLowerCase(
        "tr-TR"
      );
      return hay.includes(q);
    });
  }, [records, query]);

  return (
    <div className="flex flex-col gap-3 pb-24">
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

      {/* Top Search & Action Card */}
      <div className="bg-[#141417] rounded-2xl border border-white/[0.08] shadow-xs p-3 flex flex-col gap-2">
        <div className="relative w-full">
          <Search className="w-4 h-4 text-[#8E8E93] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Barkod, marka, ürün..."
            className="w-full h-11 pl-9 pr-3 rounded-xl border border-white/[0.12] bg-[#141417] text-sm text-white placeholder:text-[#8E8E93] focus:outline-none focus:border-[#0A84FF] focus:ring-2 focus:ring-[#0A84FF]/25"
          />
        </div>

        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => excelInputRef.current?.click()}
            className="h-10 px-2.5 rounded-xl border border-white/[0.12] bg-[#141417] hover:bg-white/[0.06] text-white/90 text-xs font-semibold inline-flex items-center justify-center gap-1 active:scale-95 transition-all cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5 text-[#0A84FF]" />
            Excel Yükle
          </button>

          <button
            type="button"
            onClick={() => onExportExcel(filtered)}
            className="h-10 px-2.5 rounded-xl border border-white/[0.12] bg-[#141417] hover:bg-white/[0.06] text-white/90 text-xs font-semibold inline-flex items-center justify-center gap-1 active:scale-95 transition-all cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-[#30D158]" />
            Excel İndir
          </button>

          <button
            type="button"
            onClick={() => onPrintLabels(filtered)}
            disabled={filtered.length === 0}
            className="h-10 px-2.5 rounded-xl border border-white/[0.12] bg-[#141417] hover:bg-white/[0.06] text-white/90 text-xs font-semibold inline-flex items-center justify-center gap-1 active:scale-95 transition-all cursor-pointer disabled:opacity-45"
          >
            <Tag className="w-3.5 h-3.5 text-[#FF9F0A]" />
            Etiket PDF
          </button>
        </div>
      </div>

      {/* Empty State */}
      {filtered.length === 0 ? (
        records.length === 0 ? (
          <EmptyState
            title="Envanterde henüz ürün yok"
            description="Giriş sekmesinden ilk ürününüzü ekleyerek envanterinizi oluşturmaya başlayın."
            actionLabel={onGoToEntry ? "İlk Ürünü Ekle" : undefined}
            onAction={onGoToEntry}
          />
        ) : (
          <EmptyState
            title="Aramanızla eşleşen kayıt bulunamadı"
            description="Farklı bir barkod, marka veya ürün adıyla arama yapmayı deneyin."
          />
        )
      ) : (
        filtered.map((item) => (
          <div
            key={item.id}
            className="bg-[#141417] rounded-2xl border border-white/[0.08] shadow-xs p-3.5 flex flex-col gap-2"
          >
            {/* Top Badges Row: #39 | 2900000000322 | sistem */}
            <div className="flex items-center flex-wrap gap-2">
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#0A84FF] text-white text-xs font-bold">
                #{item.id}
              </span>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-md bg-[#0A84FF]/10 text-white/90 font-mono text-sm font-medium tracking-tight">
                {item.barkod || "Barkodsuz"}
              </span>
              {item.barkodTipi === "sistem" && (
                <span className="text-xs text-[#8E8E93] font-medium">sistem</span>
              )}
            </div>

            {/* Product Title & Optional Photo */}
            <div className="flex items-start gap-3">
              {item.fotograf && (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={item.fotograf}
                  alt={item.urunAdi || item.marka}
                  className="w-12 h-12 rounded-xl object-cover border border-white/[0.08] shrink-0 mt-0.5"
                />
              )}
              <div className="flex-1 min-w-0">
                <div className="text-[15px] leading-snug text-white">
                  <span className="font-bold">{item.marka || "Markasız"}</span>
                  {item.urunAdi ? ` ${item.urunAdi}` : ""}
                  {item.olcu ? ` (${item.olcu})` : ""}
                </div>

                {/* Stock, Category & Price Metadata */}
                <div className="text-xs text-[#8E8E93] mt-1 leading-relaxed">
                  <span>
                    Stok: <strong className="text-white/80">{item.stok}</strong>
                  </span>
                  {" · "}
                  <span>
                    {item.kategori || "-"} / {item.urunGrubu || "-"}
                  </span>
                  {" · "}
                  <span>Alış {formatPrice(item.alisFiyati)}</span>
                  {" · "}
                  <span>Satış {formatPrice(item.satisFiyati)}</span>
                </div>

                {/* User & Timestamp */}
                <div className="text-xs text-[#8E8E93] mt-0.5">
                  {item.kullanici} · {item.olusturmaTarihi}
                </div>
              </div>
            </div>

            {/* Action Buttons Row */}
            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => onPrintLabels([item])}
                className="h-9 px-3 rounded-xl border border-white/[0.12] bg-[#141417] hover:bg-white/[0.06] text-white/90 text-xs font-semibold inline-flex items-center gap-1.5 active:scale-95 transition-all cursor-pointer"
              >
                <Tag className="w-3.5 h-3.5 text-[#FF9F0A]" />
                Etiket
              </button>

              <button
                type="button"
                onClick={() => onEditRecord(item)}
                className="h-9 px-3 rounded-xl border border-white/[0.12] bg-[#141417] hover:bg-white/[0.06] text-white/90 text-xs font-semibold inline-flex items-center gap-1.5 active:scale-95 transition-all cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5 text-[#FF9F0A]" />
                Düzenle
              </button>

              <button
                type="button"
                onClick={() => onDeleteRecord(item)}
                className="h-9 px-3 rounded-xl border border-[#FF453A]/25 bg-[#141417] hover:bg-[#FF453A]/10 text-[#FF453A] text-xs font-semibold inline-flex items-center gap-1 active:scale-95 transition-all cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Sil
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  );
}

