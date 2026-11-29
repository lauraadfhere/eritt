"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { routing } from "@/i18n/routing";
import { PROFILE_COOKIE, type LearnerProfile } from "./profile";
import type { AgeStage, Goal, LearningMode } from "@/lib/content/learn";

const ages: AgeStage[] = ["child", "teen", "adult", "senior"];
const goalValues: Goal[] = ["travel", "work", "study", "daily"];
const modeValues: LearningMode[] = ["quick", "regular", "conversation", "professional"];

function safeLocale(value: FormDataEntryValue | null) {
  return routing.locales.includes(value as (typeof routing.locales)[number])
    ? (value as string)
    : routing.defaultLocale;
}

async function readExistingProfile(): Promise<LearnerProfile> {
  const existing = (await cookies()).get(PROFILE_COOKIE)?.value;
  if (!existing) return {};
  try {
    return JSON.parse(decodeURIComponent(existing)) as LearnerProfile;
  } catch {
    return {};
  }
}

async function writeProfile(profile: LearnerProfile) {
  (await cookies()).set(PROFILE_COOKIE, encodeURIComponent(JSON.stringify(profile)), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 90,
  });
}

// Step 1 of setup: age stage, goal and profession.
export async function saveProfileAction(formData: FormData) {
  const locale = safeLocale(formData.get("locale"));
  const age = String(formData.get("age") ?? "");
  const goal = String(formData.get("goal") ?? "");
  const profession = String(formData.get("profession") ?? "").trim();
  const name = String(formData.get("name") ?? "").trim();

  if (!ages.includes(age as AgeStage) || !goalValues.includes(goal as Goal)) {
    redirect(`/${locale}/setup/profile?error=missing`);
  }

  const existing = await readExistingProfile();
  await writeProfile({
    ...existing,
    name: name || undefined,
    age: age as AgeStage,
    goal: goal as Goal,
    profession: profession || undefined,
  });
  redirect(`/${locale}/setup/placement`);
}

// Step 2 of setup: the six answers are scored on the server, never in the browser.
export async function submitPlacementAction(formData: FormData) {
  const locale = safeLocale(formData.get("locale"));
  const answers: number[] = [];
  for (let i = 0; i < 6; i += 1) {
    const value = Number(formData.get(`q${i}`));
    if (!Number.isInteger(value)) redirect(`/${locale}/setup/placement?error=missing`);
    answers.push(value);
  }

  const keys = [1, 1, 0, 1, 1, 0];
  const score = answers.reduce((total, answer, index) => total + (answer === keys[index] ? 1 : 0), 0);
  const level = score <= 2 ? "A1" : score <= 4 ? "A2" : "B1";

  const profile = await readExistingProfile();
  await writeProfile({ ...profile, level, score });
  redirect(`/${locale}/setup/result?score=${score}&level=${level}`);
}

// Guardian consent for a learner account. Stored with the profile cookie until
// the accounts collection records it server-side.
export async function recordConsentAction(formData: FormData) {
  const locale = safeLocale(formData.get("locale"));
  if (formData.get("consent") !== "yes") {
    redirect(`/${locale}/parental-consent?error=missing`);
  }

  const profile = await readExistingProfile();
  await writeProfile({ ...profile, consent: new Date().toISOString() });
  redirect(`/${locale}/parent`);
}

// Step 3 of setup: the learning mode the learner wants to start with.
export async function saveModeAction(formData: FormData) {
  const locale = safeLocale(formData.get("locale"));
  const mode = String(formData.get("mode") ?? "");
  if (!modeValues.includes(mode as LearningMode)) {
    redirect(`/${locale}/setup/mode?error=missing`);
  }

  const profile = await readExistingProfile();
  await writeProfile({ ...profile, mode: mode as LearningMode });
  redirect(`/${locale}/dashboard`);
}
