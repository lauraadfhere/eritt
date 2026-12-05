import "server-only";
import { cookies } from "next/headers";
import { CURRENCIES, CURRENCY_COOKIE, type Currency } from "./money";

export async function getCurrency(): Promise<Currency> {
  const v = (await cookies()).get(CURRENCY_COOKIE)?.value;
  return CURRENCIES.includes(v as Currency) ? (v as Currency) : "DZD";
}
