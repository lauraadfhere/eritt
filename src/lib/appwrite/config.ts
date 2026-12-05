// Appwrite project settings. The project ID and endpoint are public values;
// the API key is only read on the server (see server.ts).
export const appwriteConfig = {
  endpoint: process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT ?? "https://fra.cloud.appwrite.io/v1",
  projectId: process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID ?? "6b140c200030bc692fa5",
  databaseId: process.env.APPWRITE_DATABASE_ID ?? "ile_main",
} as const;
