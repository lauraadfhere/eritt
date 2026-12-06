"use client";

import { useEffect } from "react";
import { trackActivity } from "@/lib/actions/learn";

// Fires once per mount on learner pages — the action dedupes the daily
// streak write and folds repeat visits into one activity_events row per
// (day, type, ref) so the day's learning picture stays compact.
export function ActivityTracker({ type = "visit", refKey }: { type?: string; refKey?: string }) {
  useEffect(() => {
    void trackActivity(type, refKey);
  }, [type, refKey]);
  return null;
}
