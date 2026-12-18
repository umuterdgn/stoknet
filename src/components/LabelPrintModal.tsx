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
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-3 print:static print:inset-auto print:bg-white print:p-0">
      <div className="w-full max-w-lg max-h-[90dvh] bg-[#141417] rounded-2xl shadow-2xl border border-white/[0.08] flex flex-col overflow-hidden print:max-w-none print:max-h-none print:shadow-none print:border-0 print:rounded-none print:bg-white print:block">
        {/* Modal Header (hidden in print) */}
        <div className="flex items-center justify-between px-4 py-3 bg-[#0A0A0C] border-b border-white/[0.08] text-white no-print">
          <div className="font-semibold text-sm">
            Etiket Önizleme ({records.length} adet)
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0A84FF] hover:bg-[#0070E0] text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              Yazdır / PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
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
              className="border border-slate-300 rounded-xl p-3 bg-white text-slate-900 flex flex-col items-center text-center break-inside-avoid print:border-slate-400"
            >
              <div className="w-full flex items-center justify-between text-[10px] text-slate-500 mb-1">
                <span>#{item.id}</span>
                <span>{item.kategori || "StokNet"}</span>
              </div>
              <div className="font-bold text-slate-900 text-sm leading-tight line-clamp-2">
                {item.marka} {item.urunAdi}
              </div>
              {item.olcu && (
                <div className="text-xs text-slate-600 mt-0.5">{item.olcu}</div>
              )}
              <div className="my-1.5 flex justify-center w-full overflow-hidden">
                <BarcodeSvg value={item.barkod} height={42} width={1.45} fontSize={11} />
              </div>
              {item.satisFiyati !== null && (
                <div className="text-sm font-extrabold text-[#0A84FF] mt-0.5 tabular-nums">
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
