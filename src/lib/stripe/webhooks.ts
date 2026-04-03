import Stripe from 'stripe'
import { createClient } from '@supabase/supabase-js'
import {
  trackSubscriptionCreated,
  trackTrialStarted,
  trackPaymentSucceeded,
  trackPaymentFailed,
  trackSubscriptionCancelled,
  trackPlanChanged,
  trackCustomEvent,
} from '@/lib/analytics/telemetry'

function getStripe() {
  return new Stripe(process.env.STRIPE_SECRET_KEY!, {
    apiVersion: '2026-02-25.clover',
  })
}

function getSubscriptionPeriodEnd(subscription: Stripe.Subscription): string | null {
  // current_period_end was removed in Stripe API 2026-02-25.clover
  const raw = subscription as unknown as Record<string, unknown>
  if (typeof raw['current_period_end'] === 'number') {
    return new Date((raw['current_period_end'] as number) * 1000).toISOString()
  }
  return null
}

function getSubscriptionTrialEnd(subscription: Stripe.Subscription): string | null {
  const raw = subscription as unknown as Record<string, unknown>
  if (typeof raw['trial_end'] === 'number') {
    return new Date((raw['trial_end'] as number) * 1000).toISOString()
  }
  return null
}

export async function handleWebhook(body: string, signature: string) {
  if (!process.env.STRIPE_SECRET_KEY || !process.env.STRIPE_WEBHOOK_SECRET) {
    return { received: false }
  }

  const stripe = getStripe()

  const event = stripe.webhooks.constructEvent(
    body,
    signature,
    process.env.STRIPE_WEBHOOK_SECRET!
  )

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )

  // Deduplicate: skip if we've already processed this event
  const { data: existing } = await supabase
    .from('webhook_events')
    .select('id')
    .eq('id', event.id)
    .single()

  if (existing) {
    return { received: true, deduplicated: true }
  }

  // Record event before processing (idempotent on conflict)
  await supabase
    .from('webhook_events')
    .upsert({ id: event.id, event_type: event.type })

  switch (event.type) {
    case 'checkout.session.completed': {
      const session = event.data.object as Stripe.Checkout.Session
      const userId = session.metadata?.userId
      if (!userId || !session.subscription) break

      const subscription = await stripe.subscriptions.retrieve(
        session.subscription as string
      )

      await supabase.from('subscriptions').upsert({
        user_id: userId,
        stripe_customer_id: session.customer as string,
        stripe_subscription_id: subscription.id,
        status: subscription.status,
        price_id: subscription.items.data[0]?.price.id,
        current_period_end: getSubscriptionPeriodEnd(subscription),
        trial_end: getSubscriptionTrialEnd(subscription),
      })

      const price = subscription.items.data[0]?.price
      const planName = price?.nickname ?? price?.id ?? 'unknown'
      const interval = price?.recurring?.interval === 'year' ? 'annual' as const : 'monthly' as const
      const amount = (price?.unit_amount ?? 0) / 100

      if (subscription.trial_end) {
        const trialDays = Math.round(
          ((subscription.trial_end as number) * 1000 - Date.now()) / (1000 * 60 * 60 * 24)
        )
        await trackTrialStarted({ plan_name: planName, trial_duration_days: trialDays })
      }
      await trackSubscriptionCreated({
        plan_name: planName,
        price: amount,
        billing_interval: interval,
        is_annual: interval === 'annual',
      })
      break
    }

    case 'customer.subscription.updated': {
      const subscription = event.data.object as Stripe.Subscription

      const isPaused = !!(subscription as unknown as Record<string, unknown>)['pause_collection']

      await supabase
        .from('subscriptions')
        .update({
          status: isPaused ? 'paused' : subscription.status,
          current_period_end: getSubscriptionPeriodEnd(subscription),
          trial_end: getSubscriptionTrialEnd(subscription),
          paused_at: isPaused ? new Date().toISOString() : null,
        })
        .eq('stripe_subscription_id', subscription.id)

      // Track plan change if price changed (not pause/resume)
      const prevAttrs = event.data.previous_attributes as Record<string, unknown> | undefined
      if (prevAttrs?.items) {
        const newPrice = subscription.items.data[0]?.price
        const newPlanName = newPrice?.nickname ?? newPrice?.id ?? 'unknown'
        const newAmount = (newPrice?.unit_amount ?? 0) / 100
        const newInterval = newPrice?.recurring?.interval === 'year' ? 'annual' as const : 'monthly' as const
        await trackPlanChanged({
          from_plan: 'previous',
          to_plan: newPlanName,
          price_delta: newAmount,
          billing_interval: newInterval,
          direction: newAmount > 0 ? 'upgraded' : 'downgraded',
        })
      }
      break
    }

    case 'customer.subscription.deleted': {
      const subscription = event.data.object as Stripe.Subscription
      await supabase
        .from('subscriptions')
        .update({
          status: subscription.status,
          current_period_end: getSubscriptionPeriodEnd(subscription),
          paused_at: null,
        })
        .eq('stripe_subscription_id', subscription.id)

      const cancelledPrice = subscription.items.data[0]?.price
      const cancelledPlanName = cancelledPrice?.nickname ?? cancelledPrice?.id ?? 'unknown'
      const cancelledAmount = (cancelledPrice?.unit_amount ?? 0) / 100
      const createdAt = new Date((subscription.created as number) * 1000)
      const monthsActive = Math.round(
        (Date.now() - createdAt.getTime()) / (1000 * 60 * 60 * 24 * 30)
      )
      await trackSubscriptionCancelled({
        plan_name: cancelledPlanName,
        months_active: monthsActive,
        mrr_lost: cancelledAmount,
      })
      break
    }

    case 'customer.subscription.paused': {
      const subscription = event.data.object as Stripe.Subscription
      await supabase
        .from('subscriptions')
        .update({
          status: 'paused',
          paused_at: new Date().toISOString(),
        })
        .eq('stripe_subscription_id', subscription.id)

      await trackCustomEvent('subscription_paused', { subscription_id: subscription.id })
      break
    }

    case 'customer.subscription.resumed': {
      const subscription = event.data.object as Stripe.Subscription
      await supabase
        .from('subscriptions')
        .update({
          status: 'active',
          paused_at: null,
          current_period_end: getSubscriptionPeriodEnd(subscription),
        })
        .eq('stripe_subscription_id', subscription.id)

      await trackCustomEvent('subscription_resumed', { subscription_id: subscription.id })
      break
    }

    case 'invoice.payment_succeeded': {
      const invoice = event.data.object as Stripe.Invoice
      await trackPaymentSucceeded({
        amount: (invoice.amount_paid ?? 0) / 100,
        currency: invoice.currency ?? 'usd',
        plan_name: (invoice.lines?.data[0] as any)?.price?.nickname ?? 'unknown',
      })
      break
    }

    case 'invoice.payment_failed': {
      const invoice = event.data.object as Stripe.Invoice
      await trackPaymentFailed({
        amount: (invoice.amount_due ?? 0) / 100,
        currency: invoice.currency ?? 'usd',
        failure_reason: (invoice as unknown as Record<string, unknown>).last_finalization_error
          ? String((invoice as unknown as Record<string, unknown>).last_finalization_error)
          : 'unknown',
      })
      break
    }

    case 'invoice.created': {
      const invoice = event.data.object as Stripe.Invoice
      await trackCustomEvent('invoice_created', {
        invoice_id: invoice.id,
        amount: (invoice.amount_due ?? 0) / 100,
        currency: invoice.currency ?? 'usd',
      })
      break
    }

    case 'billing_portal.session.created': {
      await trackCustomEvent('billing_portal_opened', {
        event_id: event.id,
      })
      break
    }

    case 'radar.early_fraud_warning.created': {
      const warning = event.data.object as { charge: string; fraud_type: string }
      if (warning.charge) {
        const charge = await stripe.charges.retrieve(warning.charge)
        if (charge.customer) {
          await stripe.customers.update(charge.customer as string, {
            metadata: { fraud_screen: 'true', fraud_type: warning.fraud_type },
          })
        }
      }
      const factoryUrl = process.env.FACTORY_SUPABASE_URL
      const factoryKey = process.env.FACTORY_SUPABASE_SERVICE_ROLE_KEY
      if (factoryUrl && factoryKey) {
        const factory = createClient(factoryUrl, factoryKey)
        await factory.from('product_audit_log').insert({
          event_type: 'fraud_warning',
          payload: { charge: warning.charge, fraud_type: warning.fraud_type },
        }).then(() => {}, () => {})
      }
      break
    }

    case 'charge.dispute.created': {
      const dispute = event.data.object as Stripe.Dispute
      const factoryUrl = process.env.FACTORY_SUPABASE_URL
      const factoryKey = process.env.FACTORY_SUPABASE_SERVICE_ROLE_KEY
      if (factoryUrl && factoryKey) {
        const factory = createClient(factoryUrl, factoryKey)
        await factory.from('product_audit_log').insert({
          event_type: 'dispute_created',
          payload: {
            dispute_id: dispute.id,
            charge_id: dispute.charge,
            amount: dispute.amount,
            reason: dispute.reason,
            status: dispute.status,
          },
        }).then(() => {}, () => {})
      }
      break
    }

    case 'review.closed': {
      const review = event.data.object as { id: string; reason: string; charge: string }
      const factoryUrl = process.env.FACTORY_SUPABASE_URL
      const factoryKey = process.env.FACTORY_SUPABASE_SERVICE_ROLE_KEY
      if (factoryUrl && factoryKey) {
        const factory = createClient(factoryUrl, factoryKey)
        await factory.from('product_audit_log').insert({
          event_type: 'review_closed',
          payload: {
            review_id: review.id,
            reason: review.reason,
            charge_id: review.charge,
          },
        }).then(() => {}, () => {})
      }
      break
    }

    case 'customer.subscription.trial_will_end': {
      const subscription = event.data.object as Stripe.Subscription

      const { data: sub } = await supabase
        .from('subscriptions')
        .select('user_id')
        .eq('stripe_subscription_id', subscription.id)
        .single()

      if (sub?.user_id) {
        const { data: userData } = await supabase.auth.admin.getUserById(sub.user_id)
        const userEmail = userData?.user?.email

        if (userEmail && subscription.trial_end) {
          const daysLeft = Math.max(
            0,
            Math.round(
              ((subscription.trial_end as number) * 1000 - Date.now()) / (1000 * 60 * 60 * 24)
            )
          )

          import('@/lib/email/client').then(({ sendEmail }) =>
            import('@/lib/email/templates/trial-ending').then(({ TrialEndingEmail }) => {
              const { createElement } = require('react')
              return sendEmail({
                to: userEmail,
                subject: `Your trial ends in ${daysLeft} day${daysLeft === 1 ? '' : 's'}`,
                react: createElement(TrialEndingEmail, { daysLeft }),
              })
            })
          ).catch(() => {})
        }
      }
      break
    }
  }

  return { received: true }
}
