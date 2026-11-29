import { Client, Account } from "appwrite";
import { appwriteConfig } from "./config";

// Browser client: uses only the public endpoint and project ID.
export function createBrowserClient() {
  const client = new Client()
    .setEndpoint(appwriteConfig.endpoint)
    .setProject(appwriteConfig.projectId);

  return { client, account: new Account(client) };
}
