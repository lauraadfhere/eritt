// Appwrite project settings. The project ID and endpoint are public values;
// the API key is only read on the server (see server.ts).
export const appwriteConfig = {
  endpoint: process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT ?? "https://cloud.appwrite.io/v1",
  projectId: process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID ?? "6ad515c80023f767eed7",
  databaseId: process.env.APPWRITE_DATABASE_ID ?? "ile_main",
} as const;
