"use client";

import React, { useMemo, useState } from "react";
import { ChevronDown, Search } from "lucide-react";
import type { FaqItem } from "@/lib/landing-data";

const CATEGORIES: Array<"Tümü" | FaqItem["category"]> = [
  "Tümü",
  "Genel",
  "Barkod & Etiket",
  "Yapay Zeka & OCR",
  "Excel & Google Sheets",
  "Güvenlik & SaaS",
  "Fiyatlandırma",
];

interface FaqExplorerProps {
  items: FaqItem[];
}

export function FaqExplorer({ items }: FaqExplorerProps) {
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState<"Tümü" | FaqItem["category"]>("Tümü");
  const [openKey, setOpenKey] = useState<string | null>(items[0]?.qTr || null);

  const filtered = useMemo(() => {
    const q = query.trim().toLocaleLowerCase("tr-TR");
    return items.filter((item) => {
      if (cat !== "Tümü" && item.category !== cat) return false;
      if (!q) return true;
      return `${item.qTr} ${item.aTr} ${item.category}`.toLocaleLowerCase("tr-TR").includes(q);
    });
  }, [items, query, cat]);

  return (
    <div className="flex flex-col gap-5">
      <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col gap-3 shadow-xs">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Sorularda ara (ör. barkod, OCR, Google Sheets, PDF, fiyat, demo)..."
            className="w-full h-11 pl-10 pr-4 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#1e4b75] focus:ring-2 focus:ring-[#1e4b75]/15"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((c) => {
            const active = cat === c;
            return (
              <button
                key={c}
                type="button"
                onClick={() => setCat(c)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                  active
                    ? "bg-[#1e4b75] border-[#1e4b75] text-white"
                    : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
                }`}
              >
                {c}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-col gap-2.5">
        {filtered.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm text-slate-500">
            Aramanızla eşleşen soru bulunamadı.
          </div>
        ) : (
          filtered.map((item) => {
            const isOpen = openKey === item.qTr;
            return (
              <div
                key={item.qTr}
                className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-2xs"
              >
                <button
                  type="button"
                  onClick={() => setOpenKey(isOpen ? null : item.qTr)}
                  className="w-full p-4 text-left flex items-center justify-between gap-3 cursor-pointer"
                >
                  <div className="flex flex-col gap-1">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#1e4b75]">
                      {item.category}
                    </span>
                    <span className="font-bold text-sm sm:text-base text-slate-900">
                      {item.qTr}
                    </span>
                  </div>
                  <ChevronDown
                    className={`w-5 h-5 text-slate-400 shrink-0 transition-transform ${
                      isOpen ? "rotate-180 text-[#1e4b75]" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-4 pb-4 pt-2 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100">
                    {item.aTr}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
