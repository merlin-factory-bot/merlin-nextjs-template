export const config = {
  name: "MyProduct",
  tagline: "One line describing your product's value",
  description: "A slightly longer description for SEO and meta tags",
  domain: "myproduct.com",
  supportEmail: "support@myproduct.com",

  theme: {
    primary: "222.2 84% 4.9%",
    accent: "210 40% 96.1%",
    radius: "0.5rem",
    fonts: { heading: "Geist", body: "Geist" },
  },

  pricing: {
    trialDays: 14,
    tiers: [
      {
        name: "Starter",
        priceIds: { monthly: "price_starter_monthly" },
        price: { monthly: 19, annual: null },
        features: ["Core feature A", "Core feature B", "5 widgets per month"],
        limits: { widgets: 5 },
      },
      {
        name: "Pro",
        priceIds: { monthly: "price_pro_monthly", annual: "price_pro_annual" },
        price: { monthly: 49, annual: 468 },
        features: ["Everything in Starter", "Advanced feature C", "Unlimited widgets", "Priority email support"],
        limits: { widgets: Infinity },
        highlighted: true,
      },
      {
        name: "Ultimate",
        priceIds: { monthly: "price_ultimate_monthly", annual: "price_ultimate_annual" },
        price: { monthly: 149, annual: 1428 },
        features: ["Everything in Pro", "Custom integrations", "Dedicated onboarding", "Phone support", "SLA guarantee"],
        limits: { widgets: Infinity },
      },
    ],
  },

  seo: {
    ogImage: "/og-default.png",
    twitterHandle: "@myproduct",
    keywords: ["saas", "productivity"],
  },

  legal: {
    companyName: "MyProduct LLC",
    jurisdiction: "Delaware, USA",
    dataCollected: ["email address", "usage analytics", "payment information"],
    thirdParties: ["Supabase", "Stripe", "Jitsu", "Vercel"],
    effectiveDate: "2026-01-01",
  },

  onboarding: {
    steps: [
      { id: "welcome", title: "Welcome to MyProduct", description: "Let's get you set up in under a minute." },
      { id: "setup", title: "Configure your workspace", description: "Set your preferences to get started." },
      { id: "activate", title: "Create your first widget", description: "Experience the core value of MyProduct.", isActivation: true },
    ],
  },

  auth: {
    providers: ["google", "apple", "facebook"] as const,
  },
} as const

export const isPreview = process.env.PREVIEW_MODE === 'true'

export type ProductConfig = typeof config
export type PricingTier = ProductConfig["pricing"]["tiers"][number]
export type AuthProvider = ProductConfig["auth"]["providers"][number]
