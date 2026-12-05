// Currency support — DZD is the store currency; EUR and USD are display
// conversions for visitors outside Algeria. Preference persists in a cookie.
// Client-safe: no server-only imports here (see ./money-server for getCurrency).

export type Currency = "DZD" | "EUR" | "USD";
export const CURRENCY_COOKIE = "ile_currency";
export const CURRENCIES: Currency[] = ["DZD", "EUR", "USD"];

export const CURRENCY_META: Record<Currency, { label: string; symbol: string }> = {
  DZD: { label: "DZD", symbol: "DA" },
  EUR: { label: "EUR", symbol: "€" },
  USD: { label: "USD", symbol: "$" },
};

// Indicative bank rates: 1 unit of foreign currency → DZD.
const TO_DZD: Record<Currency, number> = { DZD: 1, EUR: 150, USD: 137 };

export function convertFromDzd(dzd: number, to: Currency) {
  return dzd / TO_DZD[to];
}

// Persists the visitor's choice — called from client event handlers.
export function setCurrencyCookie(c: Currency) {
  document.cookie = `${CURRENCY_COOKIE}=${c};path=/;max-age=31536000;samesite=lax`;
}

export function formatMoney(dzd: number, currency: Currency, locale: string): string {
  const amount = Math.round(convertFromDzd(dzd, currency));
  const num = new Intl.NumberFormat(locale === "ar" ? "ar-DZ" : locale, { maximumFractionDigits: 0 }).format(amount);
  if (currency === "EUR") return `${num} €`;
  if (currency === "USD") return `$${num}`;
  return locale === "ar" ? `${num} دج` : `${num} DA`;
}
