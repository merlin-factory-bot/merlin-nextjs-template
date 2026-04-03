import Link from "next/link"
import { Button } from "@/components/ui/button"
import { config } from "@/product.config"

const defaultCtaText =
  config.pricing.trialDays > 0
    ? `Start your ${config.pricing.trialDays}-day free trial`
    : "Get started"

interface HeroSectionProps {
  headline: string
  subheadline: string
  ctaText?: string
  ctaHref?: string
  secondaryCtaText?: string
  secondaryCtaHref?: string
  image?: React.ReactNode
}

export function HeroSection({
  headline,
  subheadline,
  ctaText = defaultCtaText,
  ctaHref = "/login",
  secondaryCtaText = "See pricing",
  secondaryCtaHref = "#pricing",
  image,
}: HeroSectionProps) {
  return (
    <section className="py-16 px-4 sm:py-24">
      <div className="max-w-6xl mx-auto grid grid-cols-1 gap-12 lg:grid-cols-2 lg:items-center">
        <div className="flex flex-col gap-6">
          <h1 className="font-bold tracking-tight text-4xl sm:text-5xl lg:text-6xl">
            {headline}
          </h1>
          <p className="text-muted-foreground text-lg sm:text-xl max-w-prose">
            {subheadline}
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <Link href={ctaHref}>
              <Button size="lg">{ctaText}</Button>
            </Link>
            <Link href={secondaryCtaHref}>
              <Button size="lg" variant="outline">{secondaryCtaText}</Button>
            </Link>
          </div>
        </div>
        {image && (
          <div className="flex items-center justify-center">{image}</div>
        )}
      </div>
    </section>
  )
}
