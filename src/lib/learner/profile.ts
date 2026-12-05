import "server-only";
import { cookies } from "next/headers";
import type { AgeStage, Cefr, Goal, Mode } from "@/lib/types";

// Guest onboarding state ("try first, register later", errit.md §5.1).
// Moved into the profiles table on first sign-in (src/lib/session.ts).
export const PROFILE_COOKIE = "ile-profile";

export type GuestProfile = {
  name?: string;
  age?: AgeStage;
  goal?: Goal;
  profession?: string;
  mode?: Mode;
  level?: Cefr;
  score?: number;
};

export async function readGuestProfile(): Promise<GuestProfile> {
  const raw = (await cookies()).get(PROFILE_COOKIE)?.value;
  if (!raw) return {};
  try {
    return JSON.parse(decodeURIComponent(raw)) as GuestProfile;
  } catch {
    return {};
  }
}

export async function writeGuestProfile(profile: GuestProfile) {
  (await cookies()).set(PROFILE_COOKIE, encodeURIComponent(JSON.stringify(profile)), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 90,
  });
}
