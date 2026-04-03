"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import type { ReactNode } from "react"
import { config } from "@/product.config"
import { Button } from "@/components/ui/button"
import {
  trackOnboardingStepCompleted,
  trackOnboardingCompleted,
  trackActivationAchieved,
} from "@/lib/analytics"

interface OnboardingWizardProps {
  stepContent?: Record<string, ReactNode>
}

export function OnboardingWizard({ stepContent = {} }: OnboardingWizardProps) {
  const router = useRouter()
  const steps = config.onboarding.steps
  const [currentIndex, setCurrentIndex] = useState(0)
  const [completing, setCompleting] = useState(false)

  const currentStep = steps[currentIndex]
  const isLast = currentIndex === steps.length - 1
  const progress = ((currentIndex + 1) / steps.length) * 100

  async function handleNext() {
    // Track step completion
    await trackOnboardingStepCompleted({
      step_name: currentStep.id,
      step_number: currentIndex + 1,
      total_steps: steps.length,
    })

    // Track activation if this is the activation step
    if ("isActivation" in currentStep && currentStep.isActivation) {
      await trackActivationAchieved({ activation_event_name: currentStep.id, seconds_from_signup: 0, actions_from_signup: 0 })
    }

    if (isLast) {
      await handleComplete()
    } else {
      setCurrentIndex((i) => i + 1)
    }
  }

  async function handleSkip() {
    if (isLast) {
      await handleComplete()
    } else {
      setCurrentIndex((i) => i + 1)
    }
  }

  function handleBack() {
    if (currentIndex > 0) setCurrentIndex((i) => i - 1)
  }

  async function handleComplete() {
    setCompleting(true)
    try {
      await trackOnboardingCompleted({ total_steps: steps.length, total_duration_seconds: 0 })
      await fetch("/api/onboarding-complete", { method: "POST" })
      router.push("/dashboard")
    } catch {
      setCompleting(false)
    }
  }

  return (
    <div className="mx-auto max-w-lg w-full px-4 py-16">
      {/* Progress bar */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-muted-foreground">
            Step {currentIndex + 1} of {steps.length}
          </span>
          <span className="text-sm text-muted-foreground">
            {Math.round(progress)}%
          </span>
        </div>
        <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
          <div
            className="h-full rounded-full bg-primary transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Step content */}
      <div className="space-y-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{currentStep.title}</h1>
          <p className="mt-2 text-muted-foreground">{currentStep.description}</p>
        </div>

        {stepContent[currentStep.id] && (
          <div className="mt-6">{stepContent[currentStep.id]}</div>
        )}
      </div>

      {/* Navigation */}
      <div className="mt-10 flex items-center justify-between gap-3">
        <Button
          variant="outline"
          onClick={handleBack}
          disabled={currentIndex === 0 || completing}
        >
          Back
        </Button>

        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            onClick={handleSkip}
            disabled={completing}
          >
            Skip
          </Button>
          <Button onClick={handleNext} disabled={completing}>
            {completing ? "Finishing…" : isLast ? "Finish" : "Next"}
          </Button>
        </div>
      </div>
    </div>
  )
}
