import type { MetadataRoute } from "next"
import { config } from "@/product.config"

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = `https://${config.domain}`
  return [
    { url: siteUrl, lastModified: new Date(), changeFrequency: "weekly", priority: 1 },
    { url: `${siteUrl}/privacy`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.3 },
    { url: `${siteUrl}/terms`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.3 },
  ]
}
