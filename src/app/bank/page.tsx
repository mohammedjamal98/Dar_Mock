import { redirect } from "next/navigation";

/**
 * Retired: question banks, assessments and the schedule now live inside each
 * course (its tabs), and the Learn tab's «اليوم» card covers what's due today.
 * Kept as a redirect so old links and deep links still land somewhere sensible.
 */
export default function Retired() {
  redirect("/learn");
}
