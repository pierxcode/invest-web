import type { MetadataRoute } from "next"

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/", "/portfolio", "/analytics", "/profile", "/onboarding", "/league/"],
      },
      // Explicitly welcome major AI crawlers for AI-search visibility.
      {
        userAgent: ["GPTBot", "OAI-SearchBot", "PerplexityBot", "ClaudeBot", "Claude-Web", "Google-Extended", "CCBot", "Applebot-Extended"],
        allow: "/",
        disallow: ["/api/", "/portfolio", "/analytics", "/profile"],
      },
    ],
    sitemap: "https://stocksimulator.io/sitemap.xml",
    host: "https://stocksimulator.io",
  }
}
