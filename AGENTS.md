# Merlin Product Template — Agent Guide

This is the production template for all Merlin factory products. It provides a complete SaaS foundation — auth, payments, settings, compliance, analytics, API layer — so build agents only need to add the product-specific feature.

## What's Already Built (DO NOT rebuild these)

### Authentication (Supabase Auth SSR)
- `src/app/(auth)/login/` — Magic link + OAuth login
- `src/app/(auth)/callback/` — Auth callback handler
- `src/app/(auth)/account-locked/` — Account lockout page
- `src/middleware.ts` — Supabase session refresh middleware
- `src/lib/supabase/` — Client, server, middleware helpers
- `src/lib/security/` — CSRF, rate limiting, email validation, password checks

### Payments (Stripe)
- `src/app/api/checkout/route.ts` — Stripe Checkout session creation
- `src/app/api/portal/route.ts` — Stripe Customer Portal redirect
- `src/app/api/webhook/route.ts` — Stripe webhook handler (subscription lifecycle)
- `src/lib/stripe/` — Client, subscription enforcement, tier gating
- `src/components/billing/` — Checkout button, portal button, subscription status, upgrade prompt

### User Settings
- `src/app/(app)/settings/` — Main settings page with email, notifications, sessions
- `src/app/(app)/settings/delete-account/` — GDPR account deletion
- `src/app/(app)/settings/export-data/` — GDPR data export
- `src/components/settings/` — Notification preferences, session manager

### Compliance (GDPR + CCPA)
- `src/app/(legal)/privacy/` — Privacy policy (auto-generated from config)
- `src/app/(legal)/privacy/do-not-sell/` — CCPA Do Not Sell
- `src/app/(legal)/terms/` — Terms of service
- `src/app/api/consent/route.ts` — Consent management API
- `src/components/cookie-banner.tsx` — Cookie consent banner with GPC support
- `src/lib/consent.ts` — Consent state management
- `src/lib/gpc.ts` — Global Privacy Control detection

### Analytics (Jitsu)
- `src/lib/analytics/` — Jitsu integration, session tracking, page tracking, identify
- Golden event fires via `telemetry.ts` — build agents define what the golden event IS in product.config.ts

### Email (Resend)
- `src/lib/email/client.ts` — Resend client
- `src/lib/email/templates/` — 7 email templates (welcome, verification, trial ending, feedback, transfer, account deleted)

### API Module
- `src/app/api/v1/keys/` — API key provisioning, rotation, revocation (SHA-256 hashed)
- `src/app/api/v1/webhooks/` — Webhook endpoint CRUD + delivery log
- `src/modules/api/` — API key management, webhook delivery with HMAC signing, rate limiting middleware

### Marketing
- `src/components/marketing/` — Hero, features grid, feature showcase, pricing, FAQ, CTA, testimonials, logo bar
- `src/app/page.tsx` — Marketing landing page (config-driven)

### Onboarding
- `src/app/(app)/onboarding/` — Config-driven wizard
- `src/components/onboarding/onboarding-wizard.tsx` — Step-by-step onboarding

### Infrastructure
- `src/app/api/health/route.ts` — Health check endpoint (used by smoke tests)
- `src/lib/health-checks.ts` — Health check utilities
- `src/lib/resilience.ts` — Retry logic (cockatiel)
- `src/lib/errors/reporter.ts` — Error reporting
- `src/app/robots.ts` + `src/app/sitemap.ts` — SEO
- `src/lib/seo/` — Metadata generation, JSON-LD

### UI Components (shadcn/ui v4 + base-ui)
- `src/components/ui/` — Button, Card, Dialog, Input, Select, Sheet, Tabs, Textarea, Tooltip, etc.
- Uses `@base-ui/react` with `render` prop pattern (NOT Radix, NOT `asChild`)
- Toast: `sonner` (NOT react-hot-toast)

## What Build Agents SHOULD Do

### 1. Edit `src/product.config.ts`
This is the single source of truth for product identity. Update:
- `name`, `tagline`, `description`, `domain`, `supportEmail`
- `pricing.tiers` — define tiers with Stripe price IDs (use placeholder IDs for beta)
- `seo` — keywords, OG image path
- `onboarding.steps` — customize onboarding for the product's core value
- `legal.dataCollected` — list what data this specific product collects

### 2. Build the Product Feature
Add product-specific code in:
- `src/app/(app)/` — New pages for the product's core feature (e.g., `/dashboard` is the starting point)
- `src/lib/` — Product-specific business logic
- `src/components/` — Product-specific components

### 3. Define the Golden Event
In `product.config.ts` or via the analytics module, define the single activation event that proves a user got value. The template's analytics system fires it automatically when configured.

### 4. Update Marketing Copy
Edit the marketing components in `src/app/page.tsx` to reflect the actual product, using the existing `marketing/` components.

### 5. Add Supabase Tables (if needed)
Create new migration files in `supabase/migrations/` for product-specific tables. Always enable RLS. The template's 8 existing migrations handle auth, subscriptions, rate limits, compliance, and API module tables.

## What Build Agents MUST NOT Do

- Do not rewrite auth — it works, Supabase handles it
- Do not add a new payment system — Stripe is wired up
- Do not create new UI primitives — use `src/components/ui/`
- Do not install Radix — shadcn v4 uses `@base-ui/react`
- Do not use `asChild` — use `render` prop pattern
- Do not hardcode secrets — use `.env` vars
- Do not modify `src/middleware.ts` unless absolutely necessary
- Do not remove any existing API routes — they're all needed

## Database Schema (8 migrations)

| Migration | Tables |
|-----------|--------|
| 00001 | `profiles` (extends auth.users) |
| 00002 | `subscriptions` (Stripe sync) |
| 00003 | `rate_limits` |
| 00004 | `auth_attempts` (account locking) |
| 00005 | `compliance_requests`, `consent_records` |
| 00006 | Subscription fields (trial, status) |
| 00007 | `api_keys`, `webhook_endpoints`, `webhook_deliveries` |
| 00008 | `notification_preferences` |

## Environment Variables

See `.env.example` for the full list. Required for build verification:
- `NEXT_PUBLIC_SUPABASE_URL` + `NEXT_PUBLIC_SUPABASE_ANON_KEY` — Supabase connection
- `STRIPE_SECRET_KEY` + `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` — Stripe (can be test keys)
- `NEXT_PUBLIC_JITSU_WRITE_KEY` — Analytics (any non-empty value for build-time QA)

## Testing

```bash
pnpm test        # Vitest — security + SEO + Stripe tests
pnpm lint        # ESLint
pnpm build       # Next.js production build
```

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript 5 |
| Styling | Tailwind CSS v4 |
| UI | shadcn/ui v4 (@base-ui/react) |
| Auth | Supabase Auth (SSR) |
| Database | Supabase (PostgreSQL + RLS) |
| Payments | Stripe (Checkout + Customer Portal) |
| Email | Resend (React Email templates) |
| Analytics | Jitsu |
| Validation | Zod v4 |
| Toast | Sonner |
