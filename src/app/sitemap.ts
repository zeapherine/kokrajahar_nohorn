import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl =
    process.env.NEXT_PUBLIC_SITE_URL || "https://kokrajharhornfree.org";

  return [
    {
      url: baseUrl,
      lastModified: new Date("2026-12-15"),
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${baseUrl}/volunteer`,
      lastModified: new Date("2026-12-18"),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/report`,
      lastModified: new Date("2026-12-18"),
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${baseUrl}/feedback`,
      lastModified: new Date("2026-12-18"),
      changeFrequency: "daily",
      priority: 0.7,
    },
    {
      url: `${baseUrl}/faq`,
      lastModified: new Date("2026-12-18"),
      changeFrequency: "monthly",
      priority: 0.8,
    },
  ];
}
