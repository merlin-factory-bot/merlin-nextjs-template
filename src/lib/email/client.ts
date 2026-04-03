import { Resend } from "resend"
import { config } from "@/product.config"
import type React from "react"

let resend: Resend | null = null
function getResend() {
  if (!resend) resend = new Resend(process.env.RESEND_API_KEY)
  return resend
}

export async function sendEmail({
  to,
  subject,
  react,
}: {
  to: string
  subject: string
  react: React.ReactElement
}) {
  const { data, error } = await getResend().emails.send({
    from: `${config.name} <noreply@${config.domain}>`,
    to,
    subject,
    react,
  })
  if (error) {
    console.error("[email] Failed to send:", error)
    throw error
  }
  return data
}
