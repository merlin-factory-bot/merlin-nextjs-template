import type { Metadata } from "next"
import { buildMetadata } from "@/lib/seo/metadata"
import { config } from "@/product.config"

export const metadata: Metadata = buildMetadata({
  title: "Privacy Policy",
  description: `Privacy policy for ${config.name}`,
  noIndex: false,
  canonical: "/privacy",
})

const thirdPartyDescriptions: Record<string, string> = {
  Supabase: "Database and authentication provider. Stores your account data and application data.",
  Stripe: "Payment processing. Handles billing and subscription management.",
  Jitsu: "Product analytics. Tracks usage patterns to help us improve the product.",
  Vercel: "Hosting and infrastructure. Serves the application and handles CDN delivery.",
}

export default function PrivacyPage() {
  const { companyName, dataCollected, thirdParties, effectiveDate } = config.legal
  const { supportEmail } = config

  return (
    <div className="container max-w-3xl py-16">
      <h1 className="text-4xl font-bold mb-2">{config.name} Privacy Policy</h1>
      <p className="text-muted-foreground mb-10">Last updated: {effectiveDate}</p>

      <div className="space-y-10 text-sm leading-relaxed">
        <section className="space-y-3">
          <h2 className="text-xl font-semibold">Information We Collect</h2>
          <p>
            {companyName} collects information you provide directly and information generated through your use of the
            service. This includes:
          </p>
          <ul className="list-disc pl-6 space-y-1">
            {dataCollected.map((item) => (
              <li key={item}>{item.charAt(0).toUpperCase() + item.slice(1)}</li>
            ))}
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold">How We Use It</h2>
          <p>We use the information we collect to:</p>
          <ul className="list-disc pl-6 space-y-1">
            <li>Provide, operate, and maintain the service</li>
            <li>Process payments and manage your subscription</li>
            <li>Send transactional emails such as receipts and account notices</li>
            <li>Improve and develop the product based on usage patterns</li>
            <li>Respond to your support requests</li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold">Third-Party Services</h2>
          <p>We use the following third-party providers to operate the service:</p>
          <ul className="list-disc pl-6 space-y-2">
            {thirdParties.map((provider) => (
              <li key={provider}>
                <span className="font-medium">{provider}</span>
                {thirdPartyDescriptions[provider] ? ` — ${thirdPartyDescriptions[provider]}` : ""}
              </li>
            ))}
          </ul>
          <p>Each provider is bound by their own privacy policy and data processing agreements.</p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold">Cookies</h2>
          <p>
            We use essential cookies for authentication and session management. We may also use analytics cookies to
            understand how users interact with the service. You can disable cookies in your browser settings, though
            some features may not function correctly.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold">Data Retention</h2>
          <p>
            We retain your data for as long as your account is active. When you delete your account, we remove your
            personal data within 30 days, except where we are required to retain it for legal or compliance purposes.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold">Your Rights</h2>
          <p>Depending on your location, you may have the right to:</p>
          <ul className="list-disc pl-6 space-y-1">
            <li>Access the personal data we hold about you</li>
            <li>Request correction of inaccurate data</li>
            <li>Request deletion of your data</li>
            <li>Object to or restrict certain processing</li>
            <li>Data portability</li>
          </ul>
          <p>
            To exercise any of these rights, contact us at{" "}
            <a href={`mailto:${supportEmail}`} className="underline">
              {supportEmail}
            </a>
            .
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold">Changes to This Policy</h2>
          <p>
            We may update this policy from time to time. We will notify you of material changes by email or by
            displaying a notice in the application. Continued use of the service after changes constitutes acceptance
            of the updated policy.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold">Contact</h2>
          <p>
            Questions about this policy? Contact {companyName} at{" "}
            <a href={`mailto:${supportEmail}`} className="underline">
              {supportEmail}
            </a>
            .
          </p>
        </section>
      </div>
    </div>
  )
}
