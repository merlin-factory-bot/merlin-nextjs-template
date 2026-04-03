import type { Metadata } from "next"
import { buildMetadata } from "@/lib/seo/metadata"
import { config } from "@/product.config"

export const metadata: Metadata = buildMetadata({
  title: "Terms of Service",
  description: `Terms of service for ${config.name}`,
  noIndex: false,
  canonical: "/terms",
})

export default function TermsPage() {
  const { companyName, jurisdiction } = config.legal
  const { supportEmail } = config
  const { trialDays } = config.pricing

  return (
    <div className="container max-w-3xl py-16">
      <h1 className="text-4xl font-bold mb-2">{config.name} Terms of Service</h1>
      <p className="text-muted-foreground mb-10">Last updated: {config.legal.effectiveDate}</p>

      <div className="space-y-10 text-sm leading-relaxed">
        <section className="space-y-3">
          <h2 className="text-xl font-semibold">Agreement to Terms</h2>
          <p>
            By accessing or using {config.name}, you agree to be bound by these Terms of Service and all applicable
            laws. If you do not agree, do not use the service. These terms constitute a binding agreement between you
            and {companyName}.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold">Description of Service</h2>
          <p>
            {config.name} is a software-as-a-service product operated by {companyName}. We reserve the right to
            modify, suspend, or discontinue any part of the service at any time with reasonable notice.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold">Accounts</h2>
          <p>
            You are responsible for maintaining the security of your account credentials and for all activity that
            occurs under your account. You must be at least 18 years old and have the legal authority to enter into
            this agreement. Notify us immediately if you suspect unauthorized access.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold">Billing and Payments</h2>
          <p>
            Paid subscriptions are billed in advance on a recurring basis (monthly or annually, as selected). All
            payments are processed securely through Stripe.
          </p>
          {trialDays > 0 && (
            <p>
              New accounts may be eligible for a {trialDays}-day free trial. No charges are made during the trial
              period. You may cancel at any time before the trial ends to avoid being charged.
            </p>
          )}
          <p>
            Refunds are issued at our discretion. To request a refund, contact us at{" "}
            <a href={`mailto:${supportEmail}`} className="underline">
              {supportEmail}
            </a>{" "}
            within 14 days of the charge.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold">Acceptable Use</h2>
          <p>You agree not to:</p>
          <ul className="list-disc pl-6 space-y-1">
            <li>Use the service for any unlawful purpose</li>
            <li>Reverse engineer, decompile, or attempt to extract the source code</li>
            <li>Transmit malware, spam, or other harmful content</li>
            <li>Attempt to gain unauthorized access to any part of the service</li>
            <li>Resell or sublicense access to the service without written permission</li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold">Intellectual Property</h2>
          <p>
            {companyName} retains all rights, title, and interest in the service, including all associated
            intellectual property. You retain ownership of any content you submit. By submitting content, you grant
            us a limited license to use it to provide and improve the service.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold">Termination</h2>
          <p>
            Either party may terminate this agreement at any time. We reserve the right to suspend or terminate
            accounts that violate these terms. Upon termination, your right to access the service ceases immediately.
            Provisions that by their nature should survive termination will do so.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold">Limitation of Liability</h2>
          <p>
            To the maximum extent permitted by law, {companyName} shall not be liable for any indirect, incidental,
            special, consequential, or punitive damages arising from your use of the service. Our total liability to
            you shall not exceed the amount you paid in the 12 months preceding the claim.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold">Governing Law</h2>
          <p>
            These terms are governed by the laws of {jurisdiction}, without regard to conflict of law principles.
            Any disputes shall be resolved exclusively in the courts of {jurisdiction}.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold">Contact</h2>
          <p>
            Questions about these terms? Contact {companyName} at{" "}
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
