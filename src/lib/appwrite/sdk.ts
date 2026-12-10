// Dependency-free replacement for the node-appwrite SDK surface the app uses.
// node-appwrite bundles undici, which cannot run on Cloudflare Workers
// (undici eagerly compiles llhttp wasm and its fetch needs node sockets), so
// server code talks to Appwrite over plain fetch instead (see ./server.ts).
// These helpers replicate the exact wire formats the SDK produced.
import type { Models } from "node-appwrite";

export type { Models };

export class AppwriteException extends Error {
  code: number;
  type: string;
  response: string;

  constructor(message: string, code = 0, type = "", response = "") {
    super(message);
    this.name = "AppwriteException";
    this.code = code;
    this.type = type;
    this.response = response;
  }
}

const hexTimestamp = () => {
  const now = Date.now();
  const sec = Math.floor(now / 1000);
  const msec = now - sec * 1000;
  return sec.toString(16) + msec.toString(16).padStart(5, "0");
};

export const ID = {
  unique(padding = 7): string {
    let out = hexTimestamp();
    for (let i = 0; i < padding; i++) out += Math.floor(Math.random() * 16).toString(16);
    return out;
  },
  custom(id: string): string {
    return id;
  },
};

type QueryValue = string | number | boolean | null | QueryValue[];

const q = (
  method: string,
  attribute?: string | string[],
  values?: unknown,
): string =>
  JSON.stringify({
    method,
    ...(attribute !== undefined ? { attribute } : {}),
    ...(values !== undefined ? { values: Array.isArray(values) ? values : [values] } : {}),
  });

const parse = (queries: string[]) => queries.map((s) => JSON.parse(s) as QueryValue);

// Serializes to the exact JSON strings Appwrite's REST API expects in
// `queries[i]` params — byte-identical to node-appwrite's Query output.
export const Query = {
  equal: (attribute: string, value: QueryValue) => q("equal", attribute, value),
  notEqual: (attribute: string, value: QueryValue) => q("notEqual", attribute, value),
  lessThan: (attribute: string, value: QueryValue) => q("lessThan", attribute, value),
  lessThanEqual: (attribute: string, value: QueryValue) => q("lessThanEqual", attribute, value),
  greaterThan: (attribute: string, value: QueryValue) => q("greaterThan", attribute, value),
  greaterThanEqual: (attribute: string, value: QueryValue) => q("greaterThanEqual", attribute, value),
  isNull: (attribute: string) => q("isNull", attribute),
  isNotNull: (attribute: string) => q("isNotNull", attribute),
  between: (attribute: string, start: QueryValue, end: QueryValue) =>
    q("between", attribute, [start, end]),
  startsWith: (attribute: string, value: string) => q("startsWith", attribute, value),
  endsWith: (attribute: string, value: string) => q("endsWith", attribute, value),
  select: (attributes: string[]) => q("select", undefined, attributes),
  search: (attribute: string, value: string) => q("search", attribute, value),
  orderDesc: (attribute: string) => q("orderDesc", attribute),
  orderAsc: (attribute: string) => q("orderAsc", attribute),
  cursorAfter: (rowId: string) => q("cursorAfter", undefined, rowId),
  cursorBefore: (rowId: string) => q("cursorBefore", undefined, rowId),
  limit: (limit: number) => q("limit", undefined, limit),
  offset: (offset: number) => q("offset", undefined, offset),
  contains: (attribute: string, value: QueryValue) => q("contains", attribute, value),
  or: (queries: string[]) =>
    JSON.stringify({ method: "or", values: parse(queries) }),
  and: (queries: string[]) =>
    JSON.stringify({ method: "and", values: parse(queries) }),
};
