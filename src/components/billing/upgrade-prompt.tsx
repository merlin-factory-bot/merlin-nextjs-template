import Link from "next/link"
import { config } from "@/product.config"

interface UpgradePromptProps {
  feature: string
  currentUsage: number
  limit: number
  currentTierName: string
}

export function UpgradePrompt({ feature, currentUsage, limit, currentTierName }: UpgradePromptProps) {
  const tiers = config.pricing.tiers
  const currentTierIndex = tiers.findIndex((t) => t.name === currentTierName)

  const nextTier = tiers.slice(currentTierIndex + 1).find((t) => {
    const tierLimit = (t.limits as Record<string, number>)[feature]
    return tierLimit === undefined || tierLimit === Infinity || (typeof tierLimit === "number" && tierLimit > limit)
  })

  if (!nextTier) return null

  const nextLimit = (nextTier.limits as Record<string, number>)[feature]
  const nextLimitLabel =
    nextLimit === undefined || nextLimit === Infinity ? "unlimited" : String(nextLimit)

  return (
    <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm dark:border-amber-800 dark:bg-amber-950/30">
      <p className="text-amber-800 dark:text-amber-200">
        You&apos;ve used {currentUsage}/{limit} {feature} this month.{" "}
        <Link
          href="/settings?upgrade=true"
          className="font-medium underline underline-offset-2 hover:no-underline"
        >
          Upgrade to {nextTier.name}
        </Link>{" "}
        for {nextLimitLabel} {feature}.
      </p>
    </div>
  )
}
