// Public API for the telemetry module
export {
  // Universal events (18)
  trackPageViewed,
  trackSessionStarted,
  trackUserIdentified,
  trackAccountCreated,
  trackSessionAuthenticated,
  trackOnboardingStepCompleted,
  trackOnboardingCompleted,
  trackActivationAchieved,
  trackFeatureUsed,
  trackTrialStarted,
  trackCheckoutStarted,
  trackSubscriptionCreated,
  trackPaymentSucceeded,
  trackPaymentFailed,
  trackSubscriptionCancelled,
  trackCancellationReasonSubmitted,
  trackUsageLimitReached,
  trackPlanChanged,
  trackSupportRequestSubmitted,
  // Custom events
  trackCustomEvent,
} from './telemetry'

// Auto-tracking hooks (used by TelemetryProvider)
export { useFormIdentify } from './identify'
export { useSessionTracking } from './session'
export { usePageTracking } from './page-tracker'

// Provider component (drop into root layout)
export { TelemetryProvider } from './provider'
