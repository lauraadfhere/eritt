export type AuthErrorCode = "missing" | "invalid" | "credentials" | "exists" | "server";

export type AuthState = { error?: AuthErrorCode } | null;
