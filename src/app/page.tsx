import { MarketingLayout } from "@/components/layouts/marketing-layout"
import { HeroSection, FeaturesGrid, PricingSection, FaqSection, CtaSection, LogoBar } from "@/components/marketing"
import { Zap, Shield, BarChart3 } from "lucide-react"
import { config } from "@/product.config"

const features = [
  { icon: Zap, title: "Lightning fast", description: "Built for speed. Get results in milliseconds, not minutes." },
  { icon: Shield, title: "Secure by default", description: "Enterprise-grade security with encryption at rest and in transit." },
  { icon: BarChart3, title: "Actionable insights", description: "Clear analytics that help you make better decisions." },
]

export default function Home() {
  return (
    <MarketingLayout>
      <HeroSection headline={config.tagline} subheadline={config.description} />
      <LogoBar logos={[]} />
      <FeaturesGrid title="Everything you need" subtitle="Powerful features that help you work smarter, not harder." features={features} />
      <PricingSection />
      <FaqSection />
      <CtaSection />
    </MarketingLayout>
  )
}
