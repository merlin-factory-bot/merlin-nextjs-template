export function detectGPC(): boolean {
  if (typeof window === 'undefined') return false
  return (navigator as any).globalPrivacyControl === true
}
