import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://stoknet.vercel.app";
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/rehber", "/blog", "/bulten", "/sss", "/login", "/app", "/llms.txt"],
        disallow: ["/super-admin", "/api/"],
      },
      {
        userAgent: ["GPTBot", "OAI-SearchBot", "PerplexityBot", "ClaudeBot", "Google-Extended"],
        allow: ["/", "/rehber", "/blog", "/bulten", "/sss", "/llms.txt"],
        disallow: ["/super-admin"],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
