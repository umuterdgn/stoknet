"use client";

import React from "react";
import { Printer, X } from "lucide-react";
import type { ProductRecord } from "@/types/inventory";
import { BarcodeSvg } from "@/components/BarcodeSvg";
import { formatPrice } from "@/lib/barcode-utils";

interface LabelPrintModalProps {
  records: ProductRecord[];
  onClose: () => void;
}

export function LabelPrintModal({ records, onClose }: LabelPrintModalProps) {
  if (records.length === 0) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-3 print:static print:inset-auto print:bg-white print:p-0">
      <div className="w-full max-w-lg max-h-[90dvh] bg-[var(--surface)] rounded-2xl shadow-2xl border border-white/[0.08] flex flex-col overflow-hidden print:bg-white print:max-w-none print:max-h-none print:shadow-none print:border-0 print:rounded-none">
        {/* Modal Header (hidden in print) */}
        <div className="flex items-center justify-between px-4 py-3 bg-[var(--accent)] text-white no-print">
          <div className="font-semibold text-sm">
            Etiket Önizleme ({records.length} adet)
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--accent)] hover:bg-[#0A84FF]/85 text-white text-xs font-semibold transition-colors"
            >
              <Printer className="w-4 h-4" />
              Yazdır / PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1 rounded-lg hover:bg-white/15 transition-colors"
              aria-label="Kapat"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Label Grid */}
        <div className="p-4 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-3 print:grid-cols-2 print:gap-2 print:p-2 print:overflow-visible">
          {records.map((item) => (
            <div
              key={item.id}
              className="border border-[var(--border)] rounded-xl p-3 bg-[var(--surface)] text-white flex flex-col items-center text-center break-inside-avoid print:bg-white print:text-slate-900 print:border-slate-300"
            >
              <div className="w-full flex items-center justify-between text-[10px] text-[var(--muted)] print:text-slate-500 mb-1">
                <span>#{item.id}</span>
                <span>{item.kategori || "StokNet"}</span>
              </div>
              <div className="font-bold text-white print:text-slate-900 text-sm leading-tight line-clamp-2">
                {item.marka} {item.urunAdi}
              </div>
              {item.olcu && (
                <div className="text-xs text-[var(--muted)] print:text-slate-600 mt-0.5">{item.olcu}</div>
              )}
              <div className="my-1.5 flex justify-center w-full overflow-hidden">
                <BarcodeSvg value={item.barkod} height={42} width={1.45} fontSize={11} />
              </div>
              {item.satisFiyati !== null && (
                <div className="text-sm font-extrabold text-[var(--accent)] print:text-slate-900 mt-0.5">
                  {formatPrice(item.satisFiyati)}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

