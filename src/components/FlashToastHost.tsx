"use client";

import { useFlash, useToast } from "@/components/account/kit";

/**
 * Shows a toast queued by the previous screen (e.g. "signed in" after /login
 * replaces to Home) — the app shows these on whatever screen it lands on.
 */
export default function FlashToastHost() {
  const { show, node } = useToast();
  useFlash(show);
  return node;
}
