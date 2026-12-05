import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getLocale } from "next-intl/server";
import { createSessionClient } from "@/lib/appwrite/server";
import { can, isRole, type Permission, type Role } from "@/lib/rbac";
import { create, get, safe, type Row } from "@/lib/db";
import type { Profile } from "@/lib/types";
import { readGuestProfile } from "@/lib/learner/profile";

export const ACTIVE_PROFILE_COOKIE = "ile-active-profile";

export type SessionUser = { id: string; name: string; email: string; roles: Role[] };
export type Session = {
  user: SessionUser;
  profile: Row<Profile>;
  /** The profile being learned on: the user's own, or a child they manage. */
  active: Row<Profile>;
};

const getAccount = cache(async (): Promise<SessionUser | null> => {
  const client = await createSessionClient();
  if (!client) return null;
  try {
    const u = await client.account.get();
    const roles = u.labels.filter(isRole);
    return { id: u.$id, name: u.name || u.email.split("@")[0], email: u.email, roles: roles.length ? roles : ["learner"] };
  } catch {
    return null;
  }
});

async function ensureOwnProfile(user: SessionUser): Promise<Row<Profile>> {
  const existing = await get<Profile>("profiles", user.id);
  if (existing) return existing;
  // First sign-in: carry over anything the guest set up before registering (W01).
  const guest = await readGuestProfile();
  return create<Profile>(
    "profiles",
    {
      profileId: user.id,
      userId: user.id,
      managedBy: null,
      name: guest.name || user.name,
      ageStage: guest.age ?? null,
      uiLanguage: null,
      supportLanguage: "ar",
      mode: guest.mode ?? null,
      goal: guest.goal ?? null,
      profession: guest.profession ?? null,
      wilaya: null,
      cefrCurrent: guest.level ?? null,
      cefrGoal: null,
      placementScore: guest.score ?? null,
      dailyMinutes: null,
      xp: 0,
      streakDays: 0,
      lastActiveAt: null,
      tracks: [],
      errorProfile: [],
      accountState: "active",
      consentData: true,
      consentVoice: false,
      consentMarketing: false,
      lowData: false,
      aiEnabled: true,
      screenTimeMinutes: null,
      activeRole: null,
      onboarded: Boolean(guest.level && guest.mode),
      emailVerified: false,
      avatarFileId: null,
    },
    user.id,
  );
}

export const getSession = cache(async (): Promise<Session | null> => {
  const user = await getAccount();
  if (!user) return null;
  return safe(async () => {
    const profile = await ensureOwnProfile(user);
    let active = profile;
    const childId = (await cookies()).get(ACTIVE_PROFILE_COOKIE)?.value;
    if (childId && childId !== profile.$id) {
      const child = await get<Profile>("profiles", childId);
      // ABAC: guardian may only act as a child they manage (progress.read.child).
      if (child && child.managedBy === user.id) active = child;
    }
    return { user, profile, active };
  }, null);
});

/** The signed-in account without touching the database (header, nav). */
export const getUser = getAccount;

async function loginRedirect(): Promise<never> {
  const locale = await getLocale();
  redirect(`/${locale}/login`);
}

export async function requireSession(): Promise<Session> {
  const session = await getSession();
  if (!session) {
    if (await getAccount()) {
      const locale = await getLocale();
      redirect(`/${locale}/403?reason=database`);
    }
    return loginRedirect();
  }
  return session;
}

export async function requirePermission(...permissions: Permission[]): Promise<Session> {
  const session = await requireSession();
  if (!permissions.some((p) => can(session.user.roles, p))) {
    const locale = await getLocale();
    redirect(`/${locale}/403`);
  }
  return session;
}

export function isChildProfile(profile: Profile) {
  return profile.ageStage === "little" || profile.ageStage === "explorer";
}
