import "server-only";
import { cookies } from "next/headers";
import type { AgeStage, Goal, LearningMode, Level } from "@/lib/content/learn";

export const PROFILE_COOKIE = "ile-profile";

export type LearnerProfile = {
  name?: string;
  age?: AgeStage;
  goal?: Goal;
  profession?: string;
  mode?: LearningMode;
  level?: Level;
  score?: number;
  consent?: string;
};

export async function readProfile(): Promise<LearnerProfile> {
  const raw = (await cookies()).get(PROFILE_COOKIE)?.value;
  if (!raw) return {};
  try {
    return JSON.parse(decodeURIComponent(raw)) as LearnerProfile;
  } catch {
    return {};
  }
}
