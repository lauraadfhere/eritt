"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { CURRENCIES, CURRENCY_META, setCurrencyCookie, type Currency } from "@/lib/money";

// Segmented DZD / EUR / USD control — stores the choice in a cookie and
// refreshes server-rendered prices.
export function CurrencySwitcher({ current, label }: { current: Currency; label: string }) {
  const router = useRouter();
  const [, startTransition] = useTransition();

  const choose = (c: Currency) => {
    setCurrencyCookie(c);
    startTransition(() => router.refresh());
  };

  return (
    <div role="group" aria-label={label} className="inline-flex overflow-hidden rounded-full border border-ink/25 bg-white p-0.5">
      {CURRENCIES.map((c) => (
        <button
          key={c}
          type="button"
          aria-pressed={c === current}
          onClick={() => choose(c)}
          className={`rounded-full px-3.5 py-1.5 text-[12px] font-bold transition ${
            c === current ? "bg-ink text-sun" : "text-ink/60 hover:text-ink"
          }`}
        >
          {CURRENCY_META[c].label}
        </button>
      ))}
    </div>
  );
}
