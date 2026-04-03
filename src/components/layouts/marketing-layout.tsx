import { MarketingNav } from "@/components/layouts/marketing-nav"
import { MarketingFooter } from "@/components/layouts/marketing-footer"

export function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <MarketingNav />
      <main className="flex-1 pt-14">{children}</main>
      <MarketingFooter />
    </div>
  )
}
