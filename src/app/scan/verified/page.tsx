"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { DEMO_QR, resolveQr } from "@/lib/data/learning";

/**
 * Flutter has no separate "verified" screen: a cover scan that resolves opens
 * the course page directly (`ScanScreen._open` → `LearningFlow.openCourse`), and
 * the thank-you copy lives on the scratch-card screen (`/redeem`). This route is
 * kept only so older links land somewhere real — it forwards to the course the
 * demo cover resolves to.
 */
export default function ScanVerifiedRedirect() {
  const router = useRouter();
  useEffect(() => {
    const hit = resolveQr(DEMO_QR);
    router.replace(hit ? `/course/${hit.courseId}` : "/scan");
  }, [router]);
  return null;
}
