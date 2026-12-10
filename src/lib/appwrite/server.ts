import "server-only";
import { AppwriteException, type Models } from "./sdk";
import { cookies } from "next/headers";
import { appwriteConfig } from "./config";

export const SESSION_COOKIE = "ile-session";

// node-appwrite's bundled undici can't run on Cloudflare Workers
// (options.ALPNProtocols is unimplemented), so all server-side Appwrite calls go
// through plain fetch against the REST API with the same method signatures the
// SDK services exposed.
type Auth = { kind: "session" | "key"; cred: string };

type Json = Record<string, unknown>;

async function api<T = unknown>(
  auth: Auth,
  path: string,
  init: { method?: string; body?: Json; form?: FormData } = {},
): Promise<T> {
  const headers: Record<string, string> = {
    "x-appwrite-project": appwriteConfig.projectId,
    [auth.kind === "session" ? "x-appwrite-session" : "x-appwrite-key"]: auth.cred,
  };
  let body: BodyInit | undefined;
  if (init.form) body = init.form;
  else if (init.body !== undefined) {
    headers["content-type"] = "application/json";
    body = JSON.stringify(init.body);
  }
  const res = await fetch(`${appwriteConfig.endpoint}${path}`, {
    method: init.method ?? "GET",
    headers,
    body,
    cache: "no-store",
  });
  const data = (res.status === 204 ? {} : await res.json().catch(() => ({}))) as Json;
  if (!res.ok) {
    throw new AppwriteException(
      (data.message as string) ?? `Request failed (${res.status})`,
      res.status,
      data.type as string | undefined,
    );
  }
  return data as T;
}

const qp = (queries: string[] = []) => {
  const sp = new URLSearchParams();
  queries.forEach((q, i) => sp.append(`queries[${i}]`, q));
  return sp.size ? `?${sp.toString()}` : "";
};

const rows = (p: { databaseId: string; tableId: string }) =>
  `/tablesdb/${p.databaseId}/tables/${p.tableId}/rows`;

function accountApi(auth: Auth) {
  return {
    get: () => api<Models.User<Models.Preferences>>(auth, "/account"),
    deleteSession: (p: { sessionId: string }) =>
      api(auth, `/account/sessions/${p.sessionId}`, { method: "DELETE" }),
  };
}

function tablesDBApi(auth: Auth) {
  return {
    listRows: (p: { databaseId: string; tableId: string; queries?: string[] }) =>
      api<{ total: number; rows: Models.DefaultRow[] }>(
        auth,
        `${rows(p)}${qp(p.queries)}`,
      ),
    getRow: (p: { databaseId: string; tableId: string; rowId: string }) =>
      api<Models.DefaultRow>(auth, `${rows(p)}/${encodeURIComponent(p.rowId)}`),
    createRow: (p: {
      databaseId: string;
      tableId: string;
      rowId: string;
      data: unknown;
      permissions?: string[];
    }) => api<Models.DefaultRow>(auth, rows(p), { method: "POST", body: { rowId: p.rowId, data: p.data as Json, permissions: p.permissions } }),
    updateRow: (p: {
      databaseId: string;
      tableId: string;
      rowId: string;
      data?: unknown;
      permissions?: string[];
    }) =>
      api<Models.DefaultRow>(auth, `${rows(p)}/${encodeURIComponent(p.rowId)}`, {
        method: "PATCH",
        body: { data: p.data as Json | undefined, permissions: p.permissions },
      }),
    deleteRow: (p: { databaseId: string; tableId: string; rowId: string }) =>
      api(auth, `${rows(p)}/${encodeURIComponent(p.rowId)}`, { method: "DELETE" }),
  };
}

function usersApi(auth: Auth) {
  return {
    get: (p: { userId: string }) =>
      api<Models.User<Models.Preferences>>(auth, `/users/${encodeURIComponent(p.userId)}`),
    list: (p?: { queries?: string[]; search?: string }) => {
      const sp = new URLSearchParams();
      p?.queries?.forEach((q, i) => sp.append(`queries[${i}]`, q));
      if (p?.search) sp.append("search", p.search);
      return api<{ total: number; users: Models.User<Models.Preferences>[] }>(
        auth,
        `/users${sp.size ? `?${sp.toString()}` : ""}`,
      );
    },
    create: (
      userId: string,
      email: string,
      phone: string | undefined,
      password: string | undefined,
      name?: string,
    ) =>
      api<Models.User<Models.Preferences>>(auth, "/users", {
        method: "POST",
        body: { userId, email, phone, password, name },
      }),
    updateLabels: (p: { userId: string; labels: string[] } | string, labels?: string[]) => {
      const userId = typeof p === "string" ? p : p.userId;
      const list = typeof p === "string" ? (labels ?? []) : p.labels;
      return api(auth, `/users/${encodeURIComponent(userId)}/labels`, {
        method: "PUT",
        body: { labels: list },
      });
    },
    updateStatus: (p: { userId: string; status: boolean }) =>
      api(auth, `/users/${encodeURIComponent(p.userId)}/status`, {
        method: "PATCH",
        body: { status: p.status },
      }),
    updatePassword: (p: { userId: string; password: string }) =>
      api(auth, `/users/${encodeURIComponent(p.userId)}/password`, {
        method: "PATCH",
        body: { password: p.password },
      }),
    deleteSessions: (p: { userId: string }) =>
      api(auth, `/users/${encodeURIComponent(p.userId)}/sessions`, { method: "DELETE" }),
  };
}

function storageApi(auth: Auth) {
  return {
    createFile: (p: { bucketId: string; fileId: string; file: File; permissions?: string[] }) => {
      const form = new FormData();
      form.append("fileId", p.fileId);
      if (p.permissions) form.append("permissions", JSON.stringify(p.permissions));
      form.append("file", p.file);
      return api<Models.File>(auth, `/storage/buckets/${p.bucketId}/files`, {
        method: "POST",
        form,
      });
    },
    deleteFile: (p: { bucketId: string; fileId: string }) =>
      api(auth, `/storage/buckets/${p.bucketId}/files/${encodeURIComponent(p.fileId)}`, {
        method: "DELETE",
      }),
  };
}

// Acts as the signed-in user. Use for reads/writes the user is allowed to make.
export async function createSessionClient() {
  const session = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!session) return null;
  const auth: Auth = { kind: "session", cred: session };
  return { account: accountApi(auth), tablesDB: tablesDBApi(auth) };
}

// Signs a user in with email and password. Appwrite masks the `secret` in the
// JSON body for non-browser clients and ships it in X-Fallback-Cookies instead
// (base64 JSON {id, secret}); X-Appwrite-Session accepts that blob as-is.
export async function createPasswordSession(email: string, password: string) {
  const response = await fetch(`${appwriteConfig.endpoint}/account/sessions/email`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-appwrite-project": appwriteConfig.projectId,
    },
    body: JSON.stringify({ email, password }),
    cache: "no-store",
  });
  const data = (await response.json()) as {
    $id: string;
    userId: string;
    expire: string;
    secret: string;
    message?: string;
    type?: string;
  };
  if (!response.ok) {
    throw new AppwriteException(data.message ?? "Sign-in failed", response.status, data.type);
  }
  const fallback = response.headers.get("x-fallback-cookies");
  if (fallback) {
    try {
      const jar = JSON.parse(fallback) as Record<string, string>;
      const blob = jar[`a_session_${appwriteConfig.projectId}`] ?? Object.values(jar)[0];
      if (blob) data.secret = blob;
    } catch {
      // Keep the body secret if parsing fails.
    }
  }
  return data;
}

// Bypasses user permissions. Every caller must check the user and their role first.
export function createAdminClient() {
  const apiKey = process.env.APPWRITE_API_KEY;
  if (!apiKey) throw new Error("APPWRITE_API_KEY is not set");
  const auth: Auth = { kind: "key", cred: apiKey };
  return {
    account: accountApi(auth),
    tablesDB: tablesDBApi(auth),
    storage: storageApi(auth),
    users: usersApi(auth),
  };
}
