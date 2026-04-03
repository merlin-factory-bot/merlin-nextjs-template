import { config } from "@/product.config"

interface FaqItem {
  question: string
  answer: string
}

interface JsonLdProps {
  type: "organization" | "website" | "faq"
  faqItems?: FaqItem[]
}

export function JsonLd({ type, faqItems }: JsonLdProps) {
  const siteUrl = `https://${config.domain}`

  let schema: Record<string, unknown>

  if (type === "organization") {
    schema = {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: config.name,
      url: siteUrl,
      description: config.description,
      contactPoint: {
        "@type": "ContactPoint",
        email: config.supportEmail,
        contactType: "customer support",
      },
    }
  } else if (type === "website") {
    schema = {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: config.name,
      url: siteUrl,
      description: config.description,
    }
  } else {
    schema = {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: (faqItems ?? []).map((item) => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: item.answer,
        },
      })),
    }
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  )
}
