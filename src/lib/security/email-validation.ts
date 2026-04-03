import disposableDomains from './disposable-domains.json'

const disposableSet = new Set(
  (disposableDomains as string[]).map(d => d.toLowerCase())
)

const GMAIL_DOMAINS = new Set(['gmail.com', 'googlemail.com'])

export function isDisposableEmail(email: string): boolean {
  const domain = email.split('@')[1]?.toLowerCase()
  if (!domain) return false
  return disposableSet.has(domain)
}

export function canonicalizeGmailAddress(email: string): string {
  const lowerEmail = email.toLowerCase()
  const [localPart, domain] = lowerEmail.split('@')
  if (!localPart || !domain) return lowerEmail

  if (!GMAIL_DOMAINS.has(domain)) return lowerEmail

  const beforePlus = localPart.split('+')[0]
  const canonical = beforePlus.replace(/\./g, '')

  return `${canonical}@${domain}`
}

export async function validateEmailDomain(
  email: string
): Promise<{ valid: boolean; reason?: string }> {
  if (isDisposableEmail(email)) {
    return { valid: false, reason: 'disposable' }
  }
  return { valid: true }
}
