import Link from "next/link";
import { FadeUp } from "./Reveal";

/**
 * "You are here": the top of every page says which part of Tech2Buddy you're in and which page,
 * e.g.  Home › Studio › [⟨/⟩ Services].  Each division has its own colour, so you can tell at a glance.
 */

type Division = "studio" | "store" | "business" | "company";
export type Page = "services" | "work" | "store" | "shop" | "checkout" | "business" | "contact" | "about" | "brand" | "ecommerce";

const colours: Record<Division, { name: string; href: string; bg: string; fg: string }> = {
  studio: { name: "Studio", href: "/services", bg: "#eef2ff", fg: "#2f5bff" },
  store: { name: "Store", href: "/store", bg: "#fff3dc", fg: "var(--div-store)" },
  business: { name: "For business", href: "/business", bg: "#e7f8ef", fg: "var(--div-business)" },
  company: { name: "Company", href: "/about", bg: "#f0f0f3", fg: "var(--ink)" },
};

const icon = {
  code: "M8 7 3 12l5 5M16 7l5 5-5 5M13.5 5l-3 14",
  grid: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
  bag: "M5 8h14l-1 12H6zM9 8V6a3 3 0 0 1 6 0v2",
  basket: "M3 9h18l-2 11H5zM8 9l3-5M16 9l-3-5M9 13v3M15 13v3",
  case: "M3 8h18v11H3zM9 8V5h6v3M3 13h18",
  chat: "M4 5h16v11H9l-5 4z",
  smile: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM8.5 14a4.5 4.5 0 0 0 7 0M9 9.5h.01M15 9.5h.01",
  pen: "M4 20l4-1 11-11-3-3L5 16zM14 6l3 3",
  lock: "M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3M12 15v2",
};

const pages: Record<Page, { label: string; division: Division; icon: keyof typeof icon; parent?: boolean }> = {
  services: { label: "Services", division: "studio", icon: "code", parent: true },
  work: { label: "Our work", division: "studio", icon: "grid", parent: true },
  ecommerce: { label: "E-commerce", division: "studio", icon: "bag", parent: true },
  store: { label: "Store", division: "store", icon: "bag" },
  shop: { label: "Shop", division: "store", icon: "basket", parent: true },
  checkout: { label: "Checkout", division: "store", icon: "lock", parent: true },
  business: { label: "For business", division: "business", icon: "case" },
  contact: { label: "Start a project", division: "company", icon: "chat" },
  about: { label: "About us", division: "company", icon: "smile" },
  brand: { label: "Brand guide", division: "company", icon: "pen" },
};

function Chevron() {
  return (
    <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 shrink-0 text-ink/25" fill="none" aria-hidden>
      <path d="m6 4 4 4-4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function PageTag({ page, className = "" }: { page: Page; className?: string }) {
  const p = pages[page];
  const d = colours[p.division];
  return (
    <nav aria-label="You are here" className={className}>
      <ol className="flex flex-wrap items-center gap-1.5 text-[14px]">
        <li>
          <Link href="/" className="-mx-1 rounded-md px-1 py-1 text-muted transition-colors hover:text-ink">
            Home
          </Link>
        </li>
        {p.parent && (
          <>
            <li aria-hidden>
              <Chevron />
            </li>
            <li>
              <Link href={d.href} className="-mx-1 rounded-md px-1 py-1 text-muted transition-colors hover:text-ink">
                {d.name}
              </Link>
            </li>
          </>
        )}
        <li aria-hidden>
          <Chevron />
        </li>
        <li>
          <span
            aria-current="page"
            className="inline-flex items-center gap-2 rounded-full py-1.5 pl-2.5 pr-3.5 text-[14px] font-semibold"
            style={{ background: d.bg, color: d.fg }}
          >
            <span className="grid h-6 w-6 place-items-center rounded-full bg-white/80 dark:bg-white/15">
              <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" aria-hidden>
                <path d={icon[p.icon]} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
            {p.label}
          </span>
        </li>
      </ol>
    </nav>
  );
}

/**
 * The top of an inner page, kept compact: the page's name in its division's colour,
 * a one-line headline (the second half in grey), one short line under it, and an optional button on the right.
 */
export function PageIntro({
  page,
  title,
  muted,
  sub,
  action,
  className = "",
}: {
  page: Page;
  title: string;
  muted?: string;
  sub?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}) {
  const p = pages[page];
  const d = colours[p.division];
  return (
    <FadeUp onLoad className={`flex flex-col gap-5 border-b border-line pb-6 md:flex-row md:items-end md:justify-between md:gap-10 md:pb-8 ${className}`}>
      <div className="min-w-0">
        <p className="inline-flex items-center gap-1.5 text-[13px] font-semibold" style={{ color: d.fg }}>
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" aria-hidden>
            <path d={icon[p.icon]} stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          {p.parent ? `${d.name} · ${p.label}` : p.label}
        </p>
        <h1 className="mt-2.5 max-w-[22ch] text-[30px] font-semibold leading-[1.02] tracking-[-0.04em] sm:max-w-none sm:text-[38px] lg:text-[44px]">
          {title}
          {muted && <span className="text-muted"> {muted}</span>}
        </h1>
        {sub && <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-muted sm:text-[16px]">{sub}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </FadeUp>
  );
}
