"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Search, Calendar, Clock, ArrowRight, Newspaper } from "lucide-react";
import {
  NEWSLETTER_THEMES,
  type NewsletterIssue,
  type NewsletterTheme,
} from "@/lib/newsletter-data";

const PAGE_SIZE = 12;

interface NewsletterExplorerProps {
  issues: NewsletterIssue[];
}

export function NewsletterExplorer({ issues }: NewsletterExplorerProps) {
  const [query, setQuery] = useState("");
  const [selectedTheme, setSelectedTheme] = useState<"Tümü" | NewsletterTheme>("Tümü");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const q = query.trim().toLocaleLowerCase("tr-TR");
    return issues.filter((issue) => {
      if (selectedTheme !== "Tümü" && issue.theme !== selectedTheme) return false;
      if (!q) return true;
      const hay = `${issue.issueNumber} ${issue.title} ${issue.summary} ${issue.theme} ${issue.tipOfTheWeek}`.toLocaleLowerCase(
        "tr-TR"
      );
      return hay.includes(q);
    });
  }, [issues, query, selectedTheme]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageIssues = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  return (
    <div className="flex flex-col gap-6">
      {/* Search + Theme Filters */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col gap-3 shadow-xs">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder="105+ bülten sayısı içinde ara (ör. fire, el terminali, Google Sheets, OCR, barkod)..."
            className="w-full h-11 pl-10 pr-4 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#1e4b75] focus:ring-2 focus:ring-[#1e4b75]/15"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(["Tümü", ...NEWSLETTER_THEMES] as const).map((th) => {
            const active = selectedTheme === th;
            return (
              <button
                key={th}
                type="button"
                onClick={() => {
                  setSelectedTheme(th);
                  setPage(1);
                }}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                  active
                    ? "bg-[#1e4b75] border-[#1e4b75] text-white"
                    : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
                }`}
              >
                {th}
              </button>
            );
          })}
          <span className="ml-auto text-xs font-semibold text-slate-500">
            {filtered.length} sayı listeleniyor
          </span>
        </div>
      </div>

      {/* Issues List Grid */}
      {pageIssues.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm text-slate-500">
          Aramanızla eşleşen bülten sayısı bulunamadı.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {pageIssues.map((issue) => (
            <article
              key={issue.slug}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs hover:border-[#1e4b75]/50 hover:shadow-md transition-all flex flex-col justify-between gap-3"
            >
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2 text-[11px] font-semibold">
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800">
                    <Newspaper className="w-3 h-3" />
                    {issue.theme}
                  </span>
                  <span className="text-slate-400 inline-flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {issue.readTime}
                  </span>
                </div>

                <h2 className="font-extrabold text-base text-slate-900 leading-snug">
                  <Link href={`/bulten/${issue.slug}`} className="hover:text-[#1e4b75] transition-colors">
                    {issue.title}
                  </Link>
                </h2>

                <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">
                  {issue.summary}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-400 inline-flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" />
                  {issue.publishedAt}
                </span>
                <Link
                  href={`/bulten/${issue.slug}`}
                  className="font-bold text-[#1e4b75] hover:underline inline-flex items-center gap-1"
                >
                  Sayıyı Oku <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="h-9 px-3.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 disabled:opacity-40 cursor-pointer"
          >
            Önceki
          </button>

          {Array.from({ length: totalPages }, (_, i) => i + 1).map((pNum) => (
            <button
              key={pNum}
              type="button"
              onClick={() => setPage(pNum)}
              className={`w-9 h-9 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                pNum === safePage
                  ? "bg-[#1e4b75] border-[#1e4b75] text-white"
                  : "bg-white border-slate-300 text-slate-700 hover:bg-slate-50"
              }`}
            >
              {pNum}
            </button>
          ))}

          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="h-9 px-3.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 disabled:opacity-40 cursor-pointer"
          >
            Sonraki
          </button>
        </div>
      )}
    </div>
  );
}
