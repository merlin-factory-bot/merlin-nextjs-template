"use client"

import { useState } from "react"
import { ChevronDown } from "lucide-react"
import { config } from "@/product.config"

interface FaqItem {
  question: string
  answer: string
}

const defaultFaqs: FaqItem[] = [
  {
    question: `Is there a free trial?`,
    answer:
      config.pricing.trialDays > 0
        ? `Yes — every plan starts with a ${config.pricing.trialDays}-day free trial. No credit card required.`
        : `We offer a demo. Contact us at ${config.supportEmail} to get started.`,
  },
  {
    question: "Can I cancel anytime?",
    answer:
      "Yes. You can cancel your subscription at any time from your account settings. You'll retain access until the end of your billing period.",
  },
  {
    question: "How do I get support?",
    answer: `You can reach our support team at ${config.supportEmail}. We typically respond within one business day.`,
  },
  {
    question: "Can I change plans later?",
    answer:
      "Absolutely. You can upgrade or downgrade your plan at any time. Changes take effect immediately and are prorated.",
  },
  {
    question: "Is my data secure?",
    answer:
      "Yes. All data is encrypted at rest and in transit. We use industry-standard security practices and never sell your data.",
  },
]

interface FaqSectionProps {
  title?: string
  items?: FaqItem[]
}

export function FaqSection({ title = "Frequently asked questions", items }: FaqSectionProps) {
  const faqs = items ?? defaultFaqs
  const [openIndex, setOpenIndex] = useState<number | null>(null)

  return (
    <section id="faq" className="py-16 px-4 sm:py-24">
      <div className="max-w-2xl mx-auto">
        <h2 className="text-3xl font-bold tracking-tight text-center mb-10 sm:text-4xl">{title}</h2>
        <div className="flex flex-col divide-y divide-border border border-border rounded-xl overflow-hidden">
          {faqs.map((faq, index) => {
            const isOpen = openIndex === index
            return (
              <div key={index}>
                <button
                  onClick={() => setOpenIndex(isOpen ? null : index)}
                  className="flex w-full items-center justify-between px-5 py-4 text-left text-sm font-medium hover:bg-muted/50 transition-colors"
                  aria-expanded={isOpen}
                >
                  <span>{faq.question}</span>
                  <ChevronDown
                    className={`size-4 shrink-0 text-muted-foreground transition-transform duration-200 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 text-sm text-muted-foreground leading-relaxed">
                    {faq.answer}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
