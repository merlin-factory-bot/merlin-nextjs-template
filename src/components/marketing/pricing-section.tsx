"use client"

import { useState } from "react"
import { Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import { config } from "@/product.config"

const { tiers, trialDays } = config.pricing

const hasAnnualOption = tiers.some(
  (t) => "annual" in t.priceIds && t.priceIds.annual != null && t.price.annual != null
)

const WARN_NAMES = ["basic", "lite", "standard"]

if (process.env.NODE_ENV === "development") {
  for (const tier of tiers) {
    if (WARN_NAMES.includes(tier.name.toLowerCase())) {
      console.warn(
        `[pricing-section] Tier name "${tier.name}" is low-status. Consider renaming (e.g. Starter, Pro, Ultimate).`
      )
    }
  }
}

function getPriceId(tier: typeof tiers[number], annual: boolean): string {
  if (annual && "annual" in tier.priceIds && tier.priceIds.annual) {
    return tier.priceIds.annual as string
  }
  return tier.priceIds.monthly
}

export function PricingSection() {
  const [annual, setAnnual] = useState(false)
  const [loadingPriceId, setLoadingPriceId] = useState<string | null>(null)

  const ctaLabel = trialDays > 0 ? `Start ${trialDays}-day free trial` : "Get started"

  async function handleCheckout(priceId: string) {
    setLoadingPriceId(priceId)
    try {
      const csrfToken = document.cookie
        .split("; ")
        .find((c) => c.startsWith("csrf-token="))
        ?.split("=")[1] ?? ""
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-csrf-token": csrfToken,
        },
        body: JSON.stringify({ priceId }),
      })
      const data = await res.json()
      if (data.url) {
        window.location.href = data.url
      }
    } finally {
      setLoadingPriceId(null)
    }
  }

  return (
    <section className="py-16 px-4">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-bold tracking-tight mb-3">Simple, transparent pricing</h2>
          {trialDays > 0 && (
            <p className="text-muted-foreground">Try free for {trialDays} days. No credit card required.</p>
          )}
        </div>

        {hasAnnualOption && (
          <div className="flex items-center justify-center gap-3 mb-10">
            <span className={`text-sm ${!annual ? "font-medium" : "text-muted-foreground"}`}>Monthly</span>
            <button
              onClick={() => setAnnual(!annual)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                annual ? "bg-primary" : "bg-input"
              }`}
              aria-label="Toggle annual billing"
            >
              <span
                className={`inline-block h-4 w-4 rounded-full bg-white shadow-sm transition-transform ${
                  annual ? "translate-x-6" : "translate-x-1"
                }`}
              />
            </button>
            <span className={`text-sm ${annual ? "font-medium" : "text-muted-foreground"}`}>
              Annual <span className="text-green-600 font-medium">Save ~20%</span>
            </span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {tiers.map((tier, index) => {
            const isHighlighted = "highlighted" in tier ? tier.highlighted : index === 1
            const priceId = getPriceId(tier, annual)
            const price = annual && tier.price.annual != null ? tier.price.annual : tier.price.monthly
            const isLoading = loadingPriceId === priceId

            return (
              <div
                key={tier.name}
                className={`relative rounded-xl border p-6 flex flex-col ${
                  isHighlighted
                    ? "border-primary shadow-lg bg-primary/5 scale-[1.02]"
                    : "border-border bg-card"
                }`}
              >
                {isHighlighted && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <span className="bg-primary text-primary-foreground text-xs font-semibold px-3 py-1 rounded-full">
                      Most Popular
                    </span>
                  </div>
                )}

                <div className="mb-4">
                  <h3 className="text-lg font-semibold">{tier.name}</h3>
                  <div className="mt-2 flex items-baseline gap-1">
                    {price != null ? (
                      <>
                        <span className="text-3xl font-bold">${price}</span>
                        <span className="text-muted-foreground text-sm">
                          /{annual && tier.price.annual != null ? "year" : "mo"}
                        </span>
                      </>
                    ) : (
                      <span className="text-3xl font-bold">Free</span>
                    )}
                  </div>
                </div>

                <ul className="space-y-2 mb-6 flex-1">
                  {tier.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2 text-sm">
                      <Check className="size-4 text-green-500 mt-0.5 shrink-0" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>

                <Button
                  variant={isHighlighted ? "default" : "outline"}
                  className="w-full"
                  disabled={isLoading}
                  onClick={() => handleCheckout(priceId)}
                >
                  {isLoading ? "Redirecting..." : ctaLabel}
                </Button>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
