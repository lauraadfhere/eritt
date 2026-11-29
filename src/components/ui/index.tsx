import type { ReactNode } from "react";
import { Link } from "@/i18n/navigation";

export function PageHeader({
  backHref = "/",
  backLabel,
  eyebrow,
  title,
  subtitle,
  children,
}: {
  backHref?: string;
  backLabel?: string;
  eyebrow?: string;
  title: string;
  subtitle?: string;
  children?: ReactNode;
}) {
  return (
    <header className="border-b border-line bg-panel">
      <div className="mx-auto w-full max-w-6xl px-5 py-10 sm:py-14">
        {backLabel && (
          <Link
            href={backHref}
            className="inline-flex items-center gap-2 text-sm text-muted transition hover:text-primary-dark"
          >
            <span aria-hidden className="rtl:rotate-180">
              ←
            </span>
            {backLabel}
          </Link>
        )}
        {eyebrow && (
          <p className="mt-6 text-xs font-bold uppercase tracking-widest text-teal">
            {eyebrow}
          </p>
        )}
        <h1 className="mt-3 max-w-3xl text-balance text-3xl font-bold leading-tight text-primary-dark sm:text-5xl">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-4 max-w-2xl text-pretty text-lg leading-relaxed text-muted">
            {subtitle}
          </p>
        )}
        {children && <div className="mt-7 flex flex-wrap gap-3">{children}</div>}
      </div>
    </header>
  );
}

export function Page({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-6xl px-5 py-12 sm:py-16">
      <div className="space-y-10">{children}</div>
    </div>
  );
}

export function Section({
  title,
  description,
  children,
  aside,
}: {
  title: string;
  description?: string;
  children?: ReactNode;
  aside?: ReactNode;
}) {
  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-primary-dark sm:text-2xl">{title}</h2>
          {description && (
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
              {description}
            </p>
          )}
        </div>
        {aside}
      </div>
      {children && <div className="mt-6">{children}</div>}
    </section>
  );
}

export function Card({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`rounded-2xl border border-line bg-background p-5 sm:p-6 ${className}`}>
      {children}
    </div>
  );
}

export function CardGrid({ children, cols = 3 }: { children: ReactNode; cols?: 2 | 3 | 4 }) {
  const map = { 2: "sm:grid-cols-2", 3: "sm:grid-cols-2 lg:grid-cols-3", 4: "sm:grid-cols-2 lg:grid-cols-4" };
  return <div className={`grid gap-4 ${map[cols]}`}>{children}</div>;
}

export function Badge({ children, tone = "teal" }: { children: ReactNode; tone?: "teal" | "green" | "accent" | "muted" }) {
  const tones = {
    teal: "bg-teal/10 text-teal",
    green: "bg-green-light text-green",
    accent: "bg-accent/15 text-[#92400e]",
    muted: "bg-panel text-muted",
  } as const;
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-bold ${tones[tone]}`}>
      {children}
    </span>
  );
}

const calloutTones = {
  note: "border-line bg-panel text-foreground",
  info: "border-primary/20 bg-primary-light text-foreground",
  warn: "border-accent/40 bg-accent/10 text-foreground",
  success: "border-green/30 bg-green-light text-foreground",
} as const;

export function Callout({
  children,
  tone = "note",
  title,
}: {
  children: ReactNode;
  tone?: keyof typeof calloutTones;
  title?: string;
}) {
  return (
    <div className={`rounded-xl border p-4 text-sm leading-relaxed ${calloutTones[tone]}`}>
      {title && <p className="mb-1 font-bold">{title}</p>}
      {children}
    </div>
  );
}

export function StatGrid({
  items,
}: {
  items: { label: string; value: string; note?: string }[];
}) {
  return (
    <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((item) => (
        <div key={item.label} className="rounded-2xl border border-line bg-background p-5">
          <dt className="text-xs font-semibold uppercase tracking-wide text-muted">{item.label}</dt>
          <dd className="mt-2 text-2xl font-bold text-primary-dark">{item.value}</dd>
          {item.note && <dd className="mt-1 text-xs text-muted">{item.note}</dd>}
        </div>
      ))}
    </dl>
  );
}

export function ProgressBar({ value, label }: { value: number; label?: string }) {
  const safe = Math.max(0, Math.min(100, value));
  return (
    <div>
      {label && (
        <div className="mb-1.5 flex items-center justify-between text-xs text-muted">
          <span>{label}</span>
          <span className="font-semibold text-foreground">{safe}%</span>
        </div>
      )}
      <div
        className="h-2 w-full overflow-hidden rounded-full bg-line"
        role="progressbar"
        aria-valuenow={safe}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label}
      >
        <div className="h-full rounded-full bg-teal" style={{ width: `${safe}%` }} />
      </div>
    </div>
  );
}

export function DataTable({
  columns,
  rows,
  caption,
}: {
  columns: string[];
  rows: ReactNode[][];
  caption?: string;
}) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-line">
      <table className="w-full min-w-[36rem] border-collapse text-sm">
        {caption && <caption className="sr-only">{caption}</caption>}
        <thead className="bg-panel text-start">
          <tr>
            {columns.map((column) => (
              <th key={column} scope="col" className="px-4 py-3 text-start text-xs font-bold uppercase tracking-wide text-muted">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIndex) => (
            <tr key={rowIndex} className="border-t border-line">
              {row.map((cell, cellIndex) => (
                <td key={cellIndex} className="px-4 py-3 align-top text-foreground">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function CtaRow({ children }: { children: ReactNode }) {
  return <div className="flex flex-wrap items-center gap-3">{children}</div>;
}

export function ButtonLink({
  href,
  children,
  variant = "primary",
}: {
  href: string;
  children: ReactNode;
  variant?: "primary" | "secondary" | "ghost";
}) {
  const styles = {
    primary: "bg-primary text-white hover:bg-primary-dark",
    secondary: "border border-primary/30 bg-background text-primary-dark hover:border-primary",
    ghost: "text-primary-dark underline underline-offset-4 hover:text-primary",
  } as const;
  return (
    <Link
      href={href}
      className={`inline-flex items-center justify-center rounded-full px-5 py-2.5 text-sm font-bold transition ${styles[variant]}`}
    >
      {children}
    </Link>
  );
}

export function KeyValueList({ items }: { items: { label: string; value: string }[] }) {
  return (
    <dl className="divide-y divide-line rounded-2xl border border-line">
      {items.map((item) => (
        <div key={item.label} className="flex flex-wrap items-baseline justify-between gap-2 px-4 py-3 text-sm">
          <dt className="text-muted">{item.label}</dt>
          <dd className="font-semibold text-foreground">{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}
