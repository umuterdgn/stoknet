import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://stoknet.vercel.app";
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/rehber", "/app"],
        disallow: ["/super-admin", "/api/"],
      },
      {
        userAgent: ["GPTBot", "OAI-SearchBot", "PerplexityBot", "ClaudeBot", "Google-Extended"],
        allow: ["/", "/rehber"],
        disallow: ["/super-admin"],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
