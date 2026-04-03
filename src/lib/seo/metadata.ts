import type { Metadata } from "next"
import { config } from "@/product.config"

interface MetadataOptions {
  title?: string
  description?: string
  ogImage?: string
  noIndex?: boolean
  canonical?: string
}

export function buildMetadata(options: MetadataOptions = {}): Metadata {
  const { title, description = config.description, ogImage = config.seo.ogImage, noIndex = false, canonical } = options
  const fullTitle = title ? `${title} | ${config.name}` : config.name
  const siteUrl = `https://${config.domain}`

  return {
    title: fullTitle,
    description,
    keywords: [...config.seo.keywords],
    ...(canonical && { alternates: { canonical: `${siteUrl}${canonical}` } }),
    ...(noIndex && { robots: { index: false, follow: false } }),
    openGraph: {
      title: fullTitle, description, siteName: config.name, type: "website",
      ...(ogImage && { images: [{ url: ogImage, width: 1200, height: 630, alt: config.name }] }),
    },
    twitter: {
      card: "summary_large_image", title: fullTitle, description,
      ...(config.seo.twitterHandle && { creator: config.seo.twitterHandle }),
      ...(ogImage && { images: [ogImage] }),
    },
  }
}
