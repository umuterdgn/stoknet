import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Calendar, Check, Clock, Sparkles, Tag } from "lucide-react";
import { BLOG_POSTS, getBlogPostBySlug } from "@/lib/blog-data";
import { NewsletterSubscribeBox } from "@/components/NewsletterSubscribeBox";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://stoknet.vercel.app";

export function generateStaticParams() {
  return BLOG_POSTS.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);
  if (!post) {
    return { title: "Yazı Bulunamadı" };
  }
  return {
    title: post.title,
    description: post.excerpt,
    keywords: post.keywords,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      title: post.title,
      description: post.excerpt,
      url: `${SITE_URL}/blog/${post.slug}`,
      type: "article",
      publishedTime: post.publishedAt,
    },
  };
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);
  if (!post) notFound();

  const related = BLOG_POSTS.filter(
    (p) => p.slug !== post.slug && p.category === post.category
  ).slice(0, 3);

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt,
    datePublished: post.publishedAt,
    dateModified: post.publishedAt,
    author: { "@type": "Organization", name: "StokNet" },
    publisher: { "@type": "Organization", name: "StokNet", url: SITE_URL },
    mainEntityOfPage: `${SITE_URL}/blog/${post.slug}`,
    keywords: post.keywords.join(", "),
    inLanguage: "tr",
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Ana Sayfa", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "Blog", item: `${SITE_URL}/blog` },
      { "@type": "ListItem", position: 3, name: post.title, item: `${SITE_URL}/blog/${post.slug}` },
    ],
  };

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: post.faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  return (
    <div className="min-h-dvh bg-[#eff3f7] text-slate-900 flex flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-4xl mx-auto px-4 h-15 flex items-center justify-between gap-3">
          <Link
            href="/blog"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-[#1e4b75]"
          >
            <ArrowLeft className="w-4 h-4" />
            Tüm Blog Yazıları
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
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#eef5fc] text-[#1e4b75]">
              <Tag className="w-3 h-3" />
              {post.category}
            </span>
            <span className="inline-flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" />
              {post.publishedAt}
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              {post.readTime}
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-tight">
            {post.title}
          </h1>

          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">{post.excerpt}</p>

          {/* GEO Quick Summary Box */}
          <div className="rounded-2xl bg-[#eef5fc] border border-[#1e4b75]/20 p-4 flex flex-col gap-2">
            <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#1e4b75] uppercase">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              Özet & Temel Kazanımlar
            </div>
            <ul className="space-y-1.5 text-xs sm:text-sm text-slate-800">
              {post.keyTakeaways.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Article Body Sections */}
          <div className="flex flex-col gap-6">
            {post.sections.map((sec) => (
              <section key={sec.heading} className="flex flex-col gap-2.5">
                <h2 className="text-lg sm:text-xl font-extrabold text-slate-900">{sec.heading}</h2>
                <p className="text-sm sm:text-base text-slate-700 leading-relaxed">{sec.body}</p>
                {sec.bullets && (
                  <ul className="space-y-1.5 pl-1 pt-1">
                    {sec.bullets.map((b) => (
                      <li key={b} className="text-sm text-slate-700 flex items-start gap-2">
                        <Check className="w-4 h-4 text-[#1e4b75] shrink-0 mt-0.5" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
          </div>

          {/* Article-specific FAQs */}
          <section className="pt-5 border-t border-slate-100 flex flex-col gap-3">
            <h2 className="text-lg font-extrabold text-slate-900">Sık Sorulan Sorular</h2>
            {post.faqs.map((faq) => (
              <div
                key={faq.q}
                className="rounded-2xl bg-slate-50 border border-slate-200/80 p-4 flex flex-col gap-1.5"
              >
                <h3 className="font-bold text-sm text-slate-900">{faq.q}</h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{faq.a}</p>
              </div>
            ))}
          </section>

          {/* CTA Banner */}
          <div className="rounded-2xl bg-slate-900 text-white p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <div className="font-extrabold text-base">
                StokNet&apos;i Telefonunuzda 30 Saniyede Test Edin
              </div>
              <p className="text-xs text-slate-300 mt-0.5">
                Kayıt olmadan canlı demo ile barkod, OCR ve 6 adımlı stok girişini hemen deneyin.
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <Link
                href="/app?demo=1"
                className="h-10 px-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs inline-flex items-center gap-1"
              >
                Canlı Demo
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                href="/login?mode=register"
                className="h-10 px-4 rounded-xl bg-white/15 hover:bg-white/25 text-white font-bold text-xs inline-flex items-center"
              >
                Ücretsiz Kayıt Ol
              </Link>
            </div>
          </div>
        </article>

        {/* Related Articles */}
        {related.length > 0 && (
          <section className="flex flex-col gap-3">
            <h2 className="font-extrabold text-base text-slate-900">İlgili Rehberler</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {related.map((r) => (
                <Link
                  key={r.slug}
                  href={`/blog/${r.slug}`}
                  className="bg-white rounded-2xl border border-slate-200 p-4 hover:border-[#1e4b75]/50 transition-all flex flex-col justify-between gap-2"
                >
                  <div className="font-bold text-sm text-slate-900 leading-snug">{r.title}</div>
                  <span className="text-xs font-bold text-[#1e4b75] inline-flex items-center gap-1">
                    Oku <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}

        <NewsletterSubscribeBox compact />
      </main>
    </div>
  );
}
