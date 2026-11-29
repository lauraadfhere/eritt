import "server-only";
import { redirect } from "next/navigation";
import { createSessionClient } from "@/lib/appwrite/server";

export async function requireUser() {
  const client = await createSessionClient();
  if (!client) redirect("/login");
  try {
    return await client.account.get();
  } catch {
    redirect("/login");
  }
}

export async function requireRole(...roles: string[]) {
  const user = await requireUser();
  if (!roles.some((role) => user.labels.includes(role))) redirect("/403");
  return user;
}
