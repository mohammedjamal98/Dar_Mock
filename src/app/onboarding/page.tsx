"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/**
 * `/onboarding` — the app has **no** onboarding screen. `OnboardingScreen`
 * (lib/core/ui/screens/onboarding_screen.dart) is commented out end to end and
 * its copy keys were never added to the translation files; `main.dart` opens
 * straight into `SplashScreen`, which reveals the Home tab.
 *
 * The old mock used this route for phone + OTP sign-in, which now lives at
 * `/login` · `/otp`. Links that still point here land on sign-in.
 */
export default function OnboardingRedirect() {
  const router = useRouter();
  useEffect(() => {
    router.replace("/login");
  }, [router]);
  return <div className="h-full bg-surface" />;
}
