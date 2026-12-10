"use server";

import { ID, AppwriteException } from "@/lib/appwrite/sdk";
import { redirect } from "next/navigation";
import { routing } from "@/i18n/routing";
import { createAdminClient } from "@/lib/appwrite/server";
import { AVATAR_BUCKET } from "@/lib/avatar";
import { update } from "@/lib/db";
import { requireSession } from "@/lib/session";
import type { Profile } from "@/lib/types";

const OK_TYPES = new Set(["image/png", "image/jpeg", "image/webp"]);
const MAX_BYTES = 2 * 1024 * 1024;

function loc(v: FormDataEntryValue | null) {
  return routing.locales.includes(v as (typeof routing.locales)[number]) ? String(v) : routing.defaultLocale;
}

export async function uploadAvatar(formData: FormData) {
  const locale = loc(formData.get("locale"));
  const session = await requireSession();
  const file = formData.get("avatar");
  if (!(file instanceof File) || file.size === 0) redirect(`/${locale}/profile?avatar=empty`);
  if (!OK_TYPES.has(file.type) || file.size > MAX_BYTES) redirect(`/${locale}/profile?avatar=invalid`);

  const { storage } = createAdminClient();
  const profile = session.active;
  const fileId = ID.unique();
  await storage.createFile({ bucketId: AVATAR_BUCKET, fileId, file });

  if (profile.avatarFileId) {
    try {
      await storage.deleteFile({ bucketId: AVATAR_BUCKET, fileId: profile.avatarFileId });
    } catch (e) {
      if (!(e instanceof AppwriteException && e.code === 404)) throw e;
    }
  }
  await update<Profile>("profiles", profile.$id, { avatarFileId: fileId });
  redirect(`/${locale}/profile?avatar=saved`);
}

export async function removeAvatar(formData: FormData) {
  const locale = loc(formData.get("locale"));
  const session = await requireSession();
  const profile = session.active;
  if (profile.avatarFileId) {
    try {
      await createAdminClient().storage.deleteFile({ bucketId: AVATAR_BUCKET, fileId: profile.avatarFileId });
    } catch (e) {
      if (!(e instanceof AppwriteException && e.code === 404)) throw e;
    }
    await update<Profile>("profiles", profile.$id, { avatarFileId: null });
  }
  redirect(`/${locale}/profile?avatar=removed`);
}
