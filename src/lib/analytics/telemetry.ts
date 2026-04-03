/**
 * Universal Telemetry Module
 *
 * 18 pre-built event helpers following the Object Action (snake_case, past tense) convention.
 * All products ship with these events. The builder calls these typed helpers —
 * never constructs raw jitsu.track() calls for universal events.
 *
 * For product-specific events, use trackCustomEvent().
 */

import { jitsu } from './jitsu'

// ── Session & Navigation ──

export async function trackPageViewed(props: {
  page_path: string
  page_title: string
  referrer?: string
  utm_source?: string
  utm_medium?: string
  utm_campaign?: string
  utm_term?: string
  utm_content?: string
}) {
  await jitsu.track('page_viewed', props)
}

export async function trackSessionStarted(props: {
  referrer?: string
  device_type?: string
  browser?: string
  os?: string
  landing_page_path: string
}) {
  await jitsu.track('session_started', props)
}

// ── Identity ──

export async function trackUserIdentified(props: {
  email: string
  form_name?: string
  page_path?: string
}) {
  await jitsu.identify(props.email, { email: props.email })
  await jitsu.track('user_identified', props)
}

// ── Account & Auth ──

export async function trackAccountCreated(props: {
  auth_method: 'email' | 'google' | 'github' | 'apple'
  referral_source?: string
}) {
  await jitsu.track('account_created', props)
}

export async function trackSessionAuthenticated(props: {
  auth_method: 'email' | 'google' | 'github' | 'apple'
}) {
  await jitsu.track('session_authenticated', props)
}

// ── Onboarding & Activation ──

export async function trackOnboardingStepCompleted(props: {
  step_number: number
  step_name: string
  total_steps: number
  duration_seconds?: number
}) {
  await jitsu.track('onboarding_step_completed', props)
}

export async function trackOnboardingCompleted(props: {
  total_steps: number
  total_duration_seconds: number
}) {
  await jitsu.track('onboarding_completed', props)
}

export async function trackActivationAchieved(props: {
  activation_event_name: string
  seconds_from_signup: number
  actions_from_signup: number
}) {
  await jitsu.track('activation_achieved', props)
}

// ── Feature Usage ──

export async function trackFeatureUsed(props: {
  feature_name: string
  usage_count_session?: number
}) {
  await jitsu.track('feature_used', props)
}

// ── Revenue & Billing ──

export async function trackTrialStarted(props: {
  plan_name: string
  trial_duration_days: number
}) {
  await jitsu.track('trial_started', props)
}

export async function trackCheckoutStarted(props: {
  plan_name: string
  price: number
  billing_interval: 'monthly' | 'annual'
}) {
  await jitsu.track('checkout_started', props)
}

export async function trackSubscriptionCreated(props: {
  plan_name: string
  price: number
  billing_interval: 'monthly' | 'annual'
  is_annual: boolean
}) {
  await jitsu.track('subscription_created', props)
}

export async function trackPaymentSucceeded(props: {
  amount: number
  currency: string
  plan_name: string
}) {
  await jitsu.track('payment_succeeded', props)
}

export async function trackPaymentFailed(props: {
  amount: number
  currency: string
  failure_reason: string
}) {
  await jitsu.track('payment_failed', props)
}

export async function trackSubscriptionCancelled(props: {
  plan_name: string
  months_active: number
  mrr_lost: number
}) {
  await jitsu.track('subscription_cancelled', props)
}

export async function trackCancellationReasonSubmitted(props: {
  reason_category: string
  reason_text?: string
}) {
  await jitsu.track('cancellation_reason_submitted', props)
}

// ── Expansion ──

export async function trackUsageLimitReached(props: {
  limit_name: string
  current_value: number
  limit_value: number
}) {
  await jitsu.track('usage_limit_reached', props)
}

export async function trackPlanChanged(props: {
  from_plan: string
  to_plan: string
  price_delta: number
  billing_interval: 'monthly' | 'annual'
  direction: 'upgraded' | 'downgraded'
}) {
  await jitsu.track('plan_changed', props)
}

// ── Support ──

export async function trackSupportRequestSubmitted(props: {
  category: string
  page_path?: string
}) {
  await jitsu.track('support_request_submitted', props)
}

// ── Custom Events (product-specific) ──

const SNAKE_CASE_RE = /^[a-z][a-z0-9]*(?:_[a-z0-9]+)*$/

export async function trackCustomEvent(
  event_name: string,
  properties: Record<string, any> = {}
) {
  if (!SNAKE_CASE_RE.test(event_name)) {
    console.warn(
      `[telemetry] Event name "${event_name}" does not match snake_case convention. Expected format: object_action (e.g., invoice_sent)`
    )
  }
  await jitsu.track(event_name, properties)
}
