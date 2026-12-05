// Avatar URL builder — avatars live in the public-read `avatars` bucket,
// so the view URL can go straight into <img> tags server or client side.
import { appwriteConfig } from "@/lib/appwrite/config";

export const AVATAR_BUCKET = "avatars";

export function avatarUrl(fileId: string | null | undefined): string | null {
  if (!fileId) return null;
  return `${appwriteConfig.endpoint}/storage/buckets/${AVATAR_BUCKET}/files/${fileId}/view?project=${appwriteConfig.projectId}`;
}
