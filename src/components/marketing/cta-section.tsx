import Link from "next/link"
import { Button } from "@/components/ui/button"
import { config } from "@/product.config"

const defaultCtaText =
  config.pricing.trialDays > 0
    ? `Start your ${config.pricing.trialDays}-day free trial`
    : "Get started today"

interface CtaSectionProps {
  headline?: string
  subheadline?: string
  ctaText?: string
  ctaHref?: string
}

export function CtaSection({
  headline = `Ready to try ${config.name}?`,
  subheadline = config.description,
  ctaText = defaultCtaText,
  ctaHref = "/login",
}: CtaSectionProps) {
  return (
    <section className="py-20 px-4 bg-primary text-primary-foreground">
      <div className="max-w-2xl mx-auto text-center flex flex-col items-center gap-6">
        <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">{headline}</h2>
        <p className="text-primary-foreground/80 text-lg">{subheadline}</p>
        <Link href={ctaHref}>
          <Button size="lg" variant="secondary">{ctaText}</Button>
        </Link>
      </div>
    </section>
  )
}
