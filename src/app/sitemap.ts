import type { MetadataRoute } from "next";
import { BLOG_POSTS } from "@/lib/blog-data";
import { NEWSLETTER_ISSUES } from "@/lib/newsletter-data";

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://stoknet.vercel.app";
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: siteUrl, lastModified: now, changeFrequency: "weekly", priority: 1.0 },
    { url: `${siteUrl}/blog`, lastModified: now, changeFrequency: "daily", priority: 0.95 },
    { url: `${siteUrl}/bulten`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${siteUrl}/sss`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${siteUrl}/rehber`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${siteUrl}/login`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${siteUrl}/app`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
  ];

  const blogRoutes: MetadataRoute.Sitemap = BLOG_POSTS.map((post) => ({
    url: `${siteUrl}/blog/${post.slug}`,
    lastModified: new Date(post.publishedAt),
    changeFrequency: "monthly",
    priority: 0.75,
  }));

  const newsletterRoutes: MetadataRoute.Sitemap = NEWSLETTER_ISSUES.map((issue) => ({
    url: `${siteUrl}/bulten/${issue.slug}`,
    lastModified: new Date(issue.publishedAt),
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  return [...staticRoutes, ...blogRoutes, ...newsletterRoutes];
}
