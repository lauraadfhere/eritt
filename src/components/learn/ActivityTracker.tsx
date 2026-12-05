"use client";

import { useEffect } from "react";
import { trackActivity } from "@/lib/actions/learn";

// Fires once per mount on learner pages — the action itself dedupes to one
// profile write per day and issues at most one review reminder per day.
export function ActivityTracker() {
  useEffect(() => {
    void trackActivity();
  }, []);
  return null;
}
