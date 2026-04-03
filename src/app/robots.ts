import type { MetadataRoute } from "next"
import { config } from "@/product.config"

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/api/", "/dashboard/", "/settings/", "/onboarding/"] }],
    sitemap: `https://${config.domain}/sitemap.xml`,
  }
}
