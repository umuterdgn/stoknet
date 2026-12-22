import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Calendar, Check, Clock, Lightbulb, Newspaper } from "lucide-react";
import { NEWSLETTER_ISSUES, getNewsletterBySlug } from "@/lib/newsletter-data";
import { NewsletterSubscribeBox } from "@/components/NewsletterSubscribeBox";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://stoknet.vercel.app";

export function generateStaticParams() {
  return NEWSLETTER_ISSUES.map((issue) => ({ slug: issue.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const issue = getNewsletterBySlug(slug);
  if (!issue) return { title: "Bülten Bulunamadı" };
  return {
    title: issue.title,
    description: issue.summary,
    alternates: { canonical: `/bulten/${issue.slug}` },
    openGraph: {
      title: issue.title,
      description: issue.summary,
      url: `${SITE_URL}/bulten/${issue.slug}`,
      type: "article",
      publishedTime: issue.publishedAt,
    },
  };
}

export default async function NewsletterDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const idx = NEWSLETTER_ISSUES.findIndex((i) => i.slug === slug);
  if (idx === -1) notFound();

  const issue = NEWSLETTER_ISSUES[idx];
  const newerIssue = idx > 0 ? NEWSLETTER_ISSUES[idx - 1] : null;
  const olderIssue = idx < NEWSLETTER_ISSUES.length - 1 ? NEWSLETTER_ISSUES[idx + 1] : null;

  const newsSchema = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: issue.title,
    description: issue.summary,
    datePublished: issue.publishedAt,
    author: { "@type": "Organization", name: "StokNet" },
    publisher: { "@type": "Organization", name: "StokNet", url: SITE_URL },
    mainEntityOfPage: `${SITE_URL}/bulten/${issue.slug}`,
    inLanguage: "tr",
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Ana Sayfa", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "Haber Bülteni", item: `${SITE_URL}/bulten` },
      { "@type": "ListItem", position: 3, name: `Sayı #${issue.issueNumber}`, item: `${SITE_URL}/bulten/${issue.slug}` },
    ],
  };

  return (
    <div className="min-h-dvh bg-[#eff3f7] text-slate-900 flex flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(newsSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-4xl mx-auto px-4 h-15 flex items-center justify-between gap-3">
          <Link
            href="/bulten"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-[#1e4b75]"
          >
            <ArrowLeft className="w-4 h-4" />
            Tüm Bülten Sayıları
          </Link>
          <Link
            href="/app?demo=1"
            className="h-9 px-4 rounded-xl bg-[#1f8f45] hover:bg-[#187638] text-white text-xs font-bold inline-flex items-center gap-1.5"
          >
            Canlı Demoyu Dene
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-8 flex flex-col gap-6">
        <article className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs flex flex-col gap-6">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-500">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800">
              <Newspaper className="w-3 h-3" />
              {issue.theme}
            </span>
            <span className="inline-flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" />
              {issue.publishedAt}
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              {issue.readTime}
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-tight">
            {issue.title}
          </h1>

          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">{issue.summary}</p>

          {/* Highlights */}
          <div className="rounded-2xl bg-[#eef5fc] border border-[#1e4b75]/20 p-4 flex flex-col gap-2">
            <div className="text-xs font-extrabold text-[#1e4b75] uppercase">
              Bu Sayıda Öne Çıkanlar
            </div>
            <ul className="space-y-1.5 text-xs sm:text-sm text-slate-800">
              {issue.highlights.map((h) => (
                <li key={h} className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{h}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Deep Dive */}
          <div className="flex flex-col gap-4">
            {issue.deepDive.map((para, i) => (
              <p key={i} className="text-sm sm:text-base text-slate-700 leading-relaxed">
                {para}
              </p>
            ))}
          </div>

          {/* Tip of the Week */}
          <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 flex items-start gap-3">
            <Lightbulb className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <div className="font-extrabold text-xs uppercase text-amber-900 mb-1">
                Haftanın Saha İpucu
              </div>
              <p className="text-xs sm:text-sm text-amber-950 leading-relaxed">
                {issue.tipOfTheWeek}
              </p>
            </div>
          </div>

          {/* Prev / Next Navigation */}
          <div className="pt-4 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-3">
            {olderIssue ? (
              <Link
                href={`/bulten/${olderIssue.slug}`}
                className="p-3.5 rounded-2xl border border-slate-200 hover:border-[#1e4b75]/40 text-left"
              >
                <div className="text-[11px] font-bold text-slate-400">← Önceki Sayı</div>
                <div className="text-xs font-bold text-slate-800 mt-0.5 line-clamp-2">
                  {olderIssue.title}
                </div>
              </Link>
            ) : (
              <div />
            )}

            {newerIssue && (
              <Link
                href={`/bulten/${newerIssue.slug}`}
                className="p-3.5 rounded-2xl border border-slate-200 hover:border-[#1e4b75]/40 text-right"
              >
                <div className="text-[11px] font-bold text-slate-400">Sonraki Sayı →</div>
                <div className="text-xs font-bold text-slate-800 mt-0.5 line-clamp-2">
                  {newerIssue.title}
                </div>
              </Link>
            )}
          </div>
        </article>

        <NewsletterSubscribeBox compact />
      </main>
    </div>
  );
}
