import { Link } from "@/i18n/navigation";

export type SubNavItem = { label: string; href: string; active?: boolean };

// Dark section bar under the header (UMPT SubNav). `context` shows the role
// badge and scope (ERITTROLES §14.4: "Teacher — Class 3A").
export function SubNav({ items, label, context }: { items: SubNavItem[]; label: string; context?: string }) {
  return (
    <nav aria-label={label} className="sticky top-[52px] z-[55] bg-subnav text-white shadow-[0_2px_6px_rgba(0,0,0,0.12)] md:top-[var(--sticky-site-header)]">
      <div className="mx-auto flex max-w-[1200px] items-stretch">
        {context && <span className="hidden shrink-0 items-center border-e border-white/15 px-4 text-[13px] text-white/75 italic lg:flex">{context}</span>}
        <ul className="flex min-w-0 flex-1 items-stretch gap-1 overflow-x-auto text-[14px] font-medium [scrollbar-width:none]">
          {items.map((item) => (
            <li key={item.href} className="shrink-0">
              <Link
                href={item.href}
                aria-current={item.active ? "page" : undefined}
                className={`block border-b-2 px-3 py-3.5 transition ${
                  item.active
                    ? "border-sun font-bold text-sun"
                    : "border-transparent text-white/65 hover:text-white"
                }`}
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}
