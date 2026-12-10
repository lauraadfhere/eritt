import type { ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { HeroBanner } from "@/components/shell/HeroBanner";

// UI primitives in the UMPT world: square panels, italic bar titles, gray hero.

export function PageHeader({
  backHref = "/",
  backLabel,
  title,
  subtitle,
  children,
}: {
  backHref?: string;
  backLabel?: string;
  /** Deprecated: eyebrows are not rendered. */
  eyebrow?: string;
  title: string;
  subtitle?: string;
  children?: ReactNode;
}) {
  return (
    <>
      <HeroBanner title={title} description={subtitle}>
        {children}
      </HeroBanner>
      {backLabel && (
        <nav aria-label="Breadcrumb" className="mx-auto max-w-[1200px] px-6 pt-4 text-[13px] italic">
          <Link href={backHref} className="inline-flex items-center gap-1 text-muted hover:text-link hover:underline">
            <ChevronLeft className="size-3.5 rtl:hidden" aria-hidden />
            <ChevronRight className="size-3.5 ltr:hidden" aria-hidden />
            {backLabel}
          </Link>
        </nav>
      )}
    </>
  );
}

export function Breadcrumbs({ items }: { items: { label: string; href?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="mx-auto max-w-[1200px] px-6 pt-4 text-[13px] italic">
      <ol className="flex flex-wrap items-center gap-1.5">
        {items.map((item, i) => (
          <li key={`${item.label}-${i}`} className="flex items-center gap-1.5">
            {i > 0 && (
              <span className="text-text" aria-hidden>
                &gt;
              </span>
            )}
            {item.href ? (
              <Link href={item.href} className="text-muted hover:text-link hover:underline">
                {item.label}
              </Link>
            ) : (
              <span className="text-text" aria-current="page">
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function Page({ children, narrow = false }: { children: ReactNode; narrow?: boolean }) {
  return (
    <div className={`mx-auto w-full px-6 py-8 sm:py-10 ${narrow ? "max-w-3xl" : "max-w-[1200px]"}`}>
      <div className="space-y-10">{children}</div>
    </div>
  );
}

type TitleSize = "lg" | "md" | "sm";
const titleText: Record<TitleSize, string> = { lg: "text-[21px] font-medium", md: "text-[17px] font-semibold", sm: "text-[15px] font-semibold" };
const titleBar: Record<TitleSize, string> = { lg: "h-[18px] w-[6px]", md: "h-[16px] w-[5px]", sm: "h-[14px] w-[5px]" };

export function SectionTitle({
  children,
  as: Tag = "h2",
  size = "lg",
  tone = "default",
  className = "",
}: {
  children: ReactNode;
  as?: "h1" | "h2" | "h3" | "p";
  size?: TitleSize;
  tone?: "default" | "brand" | "accent";
  className?: string;
}) {
  const bar = tone === "brand" ? "bg-brand" : tone === "accent" ? "bg-accent" : "bg-text";
  return (
    <Tag className={`flex items-center gap-2 leading-tight text-text italic ${titleText[size]} ${className}`}>
      <span className={`block shrink-0 ${titleBar[size]} ${bar}`} aria-hidden />
      {children}
    </Tag>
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
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-rule pb-3">
        <div>
          <SectionTitle>{title}</SectionTitle>
          {description && <p className="mt-2 max-w-[70ch] text-[14px] leading-relaxed text-muted">{description}</p>}
        </div>
        {aside}
      </div>
      {children && <div className="mt-5">{children}</div>}
    </section>
  );
}

export function Panel({ title, children, className = "", aside }: { title: ReactNode; children: ReactNode; className?: string; aside?: ReactNode }) {
  return (
    <section className={`bg-panel ${className}`}>
      <div className="flex items-center justify-between gap-3 bg-panel-head px-3 py-2.5">
        <SectionTitle size="md">{title}</SectionTitle>
        {aside}
      </div>
      <div className="px-5 py-5 sm:px-6">{children}</div>
    </section>
  );
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`border border-rule bg-white p-5 ${className}`}>{children}</div>;
}

export function CardGrid({ children, cols = 3 }: { children: ReactNode; cols?: 2 | 3 | 4 }) {
  const map = { 2: "sm:grid-cols-2", 3: "sm:grid-cols-2 lg:grid-cols-3", 4: "sm:grid-cols-2 lg:grid-cols-4" };
  return <div className={`grid gap-4 ${map[cols]}`}>{children}</div>;
}

const badgeTones = {
  teal: "bg-brand-soft text-brand-dark",
  green: "bg-brand-soft text-brand-dark",
  brand: "bg-brand text-white",
  accent: "bg-[#f1e9f7] text-[#5e3a7b]",
  warn: "bg-warn-soft text-[#7a4206]",
  danger: "bg-danger-soft text-danger",
  info: "bg-info-soft text-link-hover",
  muted: "bg-panel-head text-[#444]",
} as const;

export function Badge({ children, tone = "muted" }: { children: ReactNode; tone?: keyof typeof badgeTones }) {
  return <span className={`inline-flex items-center px-2 py-0.5 text-[12px] font-semibold ${badgeTones[tone]}`}>{children}</span>;
}

const calloutTones = {
  note: "border-rule bg-panel",
  info: "border-[#b9d3ea] bg-info-soft",
  warn: "border-[#efcf9f] bg-warn-soft",
  success: "border-[#b4d9c3] bg-brand-soft",
  danger: "border-[#efb9bf] bg-danger-soft",
} as const;

export function Callout({ children, tone = "note", title }: { children: ReactNode; tone?: keyof typeof calloutTones; title?: string }) {
  return (
    <div role={tone === "danger" || tone === "warn" ? "alert" : undefined} className={`border px-4 py-3 text-[14px] leading-relaxed text-text ${calloutTones[tone]}`}>
      {title && <p className="mb-1 font-semibold">{title}</p>}
      {children}
    </div>
  );
}

export function StatGrid({ items }: { items: { label: string; value: string; note?: string }[] }) {
  return (
    <dl className="grid grid-cols-2 border-s border-t border-rule lg:grid-cols-4">
      {items.map((item) => (
        <div key={item.label} className="border-e border-b border-rule bg-white px-4 py-4">
          <dt className="text-[13px] text-muted">{item.label}</dt>
          <dd className="mt-1 text-[24px] leading-tight font-semibold text-text">{item.value}</dd>
          {item.note && <dd className="mt-1 text-[12px] text-muted">{item.note}</dd>}
        </div>
      ))}
    </dl>
  );
}

export function ProgressBar({ value, label }: { value: number; label?: string }) {
  const safe = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <div>
      {label && (
        <div className="mb-1.5 flex items-center justify-between text-[12px] text-muted">
          <span>{label}</span>
          <span className="font-semibold text-text">{safe}%</span>
        </div>
      )}
      <div className="h-2 w-full overflow-hidden bg-rule" role="progressbar" aria-valuenow={safe} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
        <div className="h-full bg-brand transition-[width] duration-500" style={{ width: `${safe}%` }} />
      </div>
    </div>
  );
}

export function DataTable({ columns, rows, caption, empty }: { columns: string[]; rows: ReactNode[][]; caption?: string; empty?: string }) {
  if (!rows.length && empty) return <EmptyState>{empty}</EmptyState>;
  return (
    <div className="overflow-x-auto border border-rule">
      <table className="w-full min-w-[36rem] border-collapse text-[14px]">
        {caption && <caption className="sr-only">{caption}</caption>}
        <thead className="bg-panel-head">
          <tr>
            {columns.map((column) => (
              <th key={column} scope="col" className="px-4 py-2.5 text-start text-[13px] font-semibold text-text">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIndex) => (
            <tr key={rowIndex} className="border-t border-rule odd:bg-white even:bg-[#fafafa]">
              {row.map((cell, cellIndex) => (
                <td key={cellIndex} className="px-4 py-3 align-top">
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

const buttonStyles = {
  primary: "bg-brand text-white hover:bg-brand-dark",
  secondary: "border border-[#8a8a8a] bg-white text-text hover:border-text",
  dark: "bg-chrome text-white hover:bg-[#292929]",
  danger: "bg-danger text-white hover:brightness-110",
  ghost: "px-0! text-link underline underline-offset-4 hover:text-link-hover",
} as const;
export type ButtonVariant = keyof typeof buttonStyles;
export const buttonClass = (variant: ButtonVariant = "primary", size: "md" | "sm" = "md") =>
  `inline-flex items-center justify-center gap-2 font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-55 ${
    size === "sm" ? "min-h-8 px-3 text-[13px]" : "min-h-10 px-5 text-[14px]"
  } ${buttonStyles[variant]}`;

export function ButtonLink({ href, children, variant = "primary", size = "md" }: { href: string; children: ReactNode; variant?: ButtonVariant; size?: "md" | "sm" }) {
  return (
    <Link href={href} className={buttonClass(variant, size)}>
      {children}
    </Link>
  );
}

export function KeyValueList({ items }: { items: { label: string; value: ReactNode }[] }) {
  return (
    <dl className="divide-y divide-rule border border-rule bg-white">
      {items.map((item) => (
        <div key={item.label} className="flex flex-wrap items-baseline justify-between gap-2 px-4 py-3 text-[14px]">
          <dt className="text-muted">{item.label}</dt>
          <dd className="font-semibold text-text">{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function EmptyState({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="border border-dashed border-[#bdbdbd] bg-[#fafafa] px-5 py-8 text-center text-[14px] text-muted">
      <p className="mx-auto max-w-[52ch]">{children}</p>
      {action && <div className="mt-4 flex justify-center">{action}</div>}
    </div>
  );
}

const fieldClass =
  "mt-1.5 block w-full rounded-lg border border-[#b5b5b5] bg-white px-3.5 py-2.5 text-[15px] text-text outline-none transition placeholder:text-[#7a7a7a] hover:border-[#8a8a8a] focus:border-ink focus:ring-2 focus:ring-sun/70";

export function Field({
  label,
  name,
  type = "text",
  hint,
  ...rest
}: { label: string; name: string; type?: string; hint?: string } & Omit<React.InputHTMLAttributes<HTMLInputElement>, "name" | "type">) {
  return (
    <label className="block text-[14px] font-medium text-text">
      {label}
      <input name={name} type={type} className={`${fieldClass} min-h-10`} {...rest} />
      {hint && <span className="mt-1 block text-[12px] font-normal text-muted">{hint}</span>}
    </label>
  );
}

export function TextArea({ label, name, rows = 4, ...rest }: { label: string; name: string } & Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, "name">) {
  return (
    <label className="block text-[14px] font-medium text-text">
      {label}
      <textarea name={name} rows={rows} className={fieldClass} {...rest} />
    </label>
  );
}

export function Select({
  label,
  name,
  options,
  ...rest
}: { label: string; name: string; options: { value: string; label: string }[] } & Omit<React.SelectHTMLAttributes<HTMLSelectElement>, "name">) {
  return (
    <label className="block text-[14px] font-medium text-text">
      {label}
      <select name={name} className={`${fieldClass} min-h-10`} {...rest}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}

export function Submit({ children, variant = "primary", size = "md", name, value }: { children: ReactNode; variant?: ButtonVariant; size?: "md" | "sm"; name?: string; value?: string }) {
  return (
    <button type="submit" name={name} value={value} className={buttonClass(variant, size)}>
      {children}
    </button>
  );
}
