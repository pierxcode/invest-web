import type { Metadata } from "next"
import { getPopular } from "@/lib/market"
import { OnboardingFlow } from "@/components/onboarding-flow"

export const revalidate = 300

export const metadata: Metadata = {
  title: "Get started — Invest",
  description:
    "Claim €1,000,000 of virtual cash and place your first practice trade in the browser. No card, nothing to install.",
}

export default async function OnboardingPage() {
  // Server-rendered so the picker has live prices before the client mounts.
  const stocks = (await getPopular()).slice(0, 6)
  return <OnboardingFlow stocks={stocks} />
}
