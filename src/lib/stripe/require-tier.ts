import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { config, type PricingTier } from "@/product.config"

export function resolveTierFromPriceId(priceId: string): PricingTier | null {
  for (const tier of config.pricing.tiers) {
    if (tier.priceIds.monthly === priceId || ("annual" in tier.priceIds && tier.priceIds.annual === priceId)) {
      return tier
    }
  }
  return null
}

export function getTierIndex(priceId: string): number {
  return config.pricing.tiers.findIndex(
    (tier) => tier.priceIds.monthly === priceId || ("annual" in tier.priceIds && tier.priceIds.annual === priceId)
  )
}

export function hasFeatureAccess(feature: string, currentUsage: number, priceId: string): boolean {
  const tier = resolveTierFromPriceId(priceId)
  if (!tier) return true
  const limit = (tier.limits as Record<string, number>)[feature]
  if (limit === undefined) return true
  return currentUsage < limit
}

export async function requireTier(minimumTierIndex: number) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/login")
  const { data: subscription } = await supabase
    .from("subscriptions").select("status, price_id").eq("user_id", user.id).single()
  if (!subscription || !["active", "trialing"].includes(subscription.status)) {
    redirect("/settings?upgrade=true")
  }
  const currentTierIndex = getTierIndex(subscription.price_id)
  if (currentTierIndex < minimumTierIndex) redirect("/settings?upgrade=true")
  return { user, tier: resolveTierFromPriceId(subscription.price_id)!, tierIndex: currentTierIndex }
}
