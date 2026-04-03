import { describe, it, expect } from 'vitest'
import {
  isDisposableEmail,
  canonicalizeGmailAddress,
  validateEmailDomain,
} from '../email-validation'

describe('isDisposableEmail', () => {
  it('rejects known disposable domains', () => {
    expect(isDisposableEmail('user@mailinator.com')).toBe(true)
    expect(isDisposableEmail('user@guerrillamail.com')).toBe(true)
  })

  it('allows legitimate domains', () => {
    expect(isDisposableEmail('user@gmail.com')).toBe(false)
    expect(isDisposableEmail('user@company.com')).toBe(false)
    expect(isDisposableEmail('user@outlook.com')).toBe(false)
  })

  it('is case-insensitive', () => {
    expect(isDisposableEmail('user@MAILINATOR.COM')).toBe(true)
  })
})

describe('canonicalizeGmailAddress', () => {
  it('removes dots from Gmail local part', () => {
    expect(canonicalizeGmailAddress('j.o.h.n@gmail.com')).toBe('john@gmail.com')
  })

  it('strips plus addressing from Gmail', () => {
    expect(canonicalizeGmailAddress('john+trial2@gmail.com')).toBe('john@gmail.com')
  })

  it('handles dots and plus together', () => {
    expect(canonicalizeGmailAddress('j.o.h.n+test@gmail.com')).toBe('john@gmail.com')
  })

  it('lowercases the entire address', () => {
    expect(canonicalizeGmailAddress('John.Doe+Spam@Gmail.Com')).toBe('johndoe@gmail.com')
  })

  it('handles googlemail.com as Gmail', () => {
    expect(canonicalizeGmailAddress('user+test@googlemail.com')).toBe('user@googlemail.com')
  })

  it('does NOT modify non-Gmail addresses', () => {
    expect(canonicalizeGmailAddress('john+test@outlook.com')).toBe('john+test@outlook.com')
  })

  it('does NOT strip dots from non-Gmail addresses', () => {
    expect(canonicalizeGmailAddress('j.doe@company.com')).toBe('j.doe@company.com')
  })
})

describe('validateEmailDomain', () => {
  it('rejects email with disposable domain', async () => {
    const result = await validateEmailDomain('user@mailinator.com')
    expect(result.valid).toBe(false)
    expect(result.reason).toBe('disposable')
  })

  it('accepts email with legitimate domain', async () => {
    const result = await validateEmailDomain('user@gmail.com')
    expect(result.valid).toBe(true)
  })
})
