"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, use, useEffect, useState } from "react";
import { browser } from "react-dom";
import { needsAction, resetDemo, useAdmin } from "@/lib/admin/store";
import { clientBase, ownBase } from "@/lib/admin/place";
import { HomeLink } from "./ui";
import { ThemeToggle } from "@/components/Theme";
import { Logo } from "@/components/Nav";
import { NewOrderAlerts, openSearch, Search } from "./Search";
import { IfAllowed } from "./Screen";
import { InstallRow } from "./InstallApp";
import StoreMark from "./StoreMark";
import Toasts from "./Toasts";

const icons = {
  home: "M3.5 10.5 12 3.5l8.5 7V20a1 1 0 0 1-1 1H15v-6H9v6H4.5a1 1 0 0 1-1-1v-9.5Z",
  orders: "M5 7h14l-1 13H6L5 7Zm3 0V6a4 4 0 0 1 8 0v1",
  products:
    "M12 3 3.5 7.5 12 12l8.5-4.5L12 3ZM3.5 7.5v9L12 21m0-9v9m0 0 8.5-4.5v-9",
  discounts:
    "M20 12.5 12.5 20a1.5 1.5 0 0 1-2.1 0L4 13.6V4h9.6l6.4 6.4a1.5 1.5 0 0 1 0 2.1ZM8.5 8.5h.01",
  customers:
    "M16 20v-1.5a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4V20M9.5 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM21 20v-1.5a4 4 0 0 0-3-3.85M16 4.15a3.5 3.5 0 0 1 0 6.7",
  analytics: "M4 20V11m5.33 9V4m5.34 16v-6M20 20V8",
  settings:
    "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm7.4-3c0-.45-.04-.88-.1-1.3l2-1.6-2-3.4-2.4 1a7.3 7.3 0 0 0-2.2-1.3L14.4 3h-4l-.4 2.4a7.3 7.3 0 0 0-2.2 1.3l-2.4-1-2 3.4 2 1.6a7.4 7.4 0 0 0 0 2.6l-2 1.6 2 3.4 2.4-1a7.3 7.3 0 0 0 2.2 1.3l.4 2.4h4l.4-2.4a7.3 7.3 0 0 0 2.2-1.3l2.4 1 2-3.4-2-1.6c.06-.42.1-.85.1-1.3Z",
  more: "M5 12h.01M12 12h.01M19 12h.01",
  content: "M4 5h16M4 9.5h16M4 14h10M4 18.5h7",
  design: "M12 3a9 9 0 1 0 0 18c1.1 0 1.6-.8 1.3-1.7-.4-1.1.3-2.3 1.5-2.3H17a4 4 0 0 0 4-4c0-5.5-4-10-9-10ZM7.5 11.5h.01M10 7.5h.01M14.5 7.5h.01",
  payouts: "M3 7.5h18v11H3zM3 11h18M7 15h3",
  plan: "M4 20V10M10 20V4M16 20v-7M22 20H2",
  reports: "M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h6",
  search: "M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13Zm4.6-1.9L20 20",
};

const nav = [
  { href: "", label: "Home", icon: icons.home },
  { href: "/orders", label: "Orders", icon: icons.orders },
  { href: "/products", label: "Products", icon: icons.products },
  { href: "/discounts", label: "Discounts", icon: icons.discounts },
  { href: "/customers", label: "Customers", icon: icons.customers },
  { href: "/design", label: "Design", icon: icons.design },
  { href: "/content", label: "Content", icon: icons.content },
  { href: "/analytics", label: "Analytics", icon: icons.analytics },
  { href: "/reports", label: "Reports", icon: icons.reports },
  { href: "/payouts", label: "Payouts", icon: icons.payouts },
  { href: "/plan", label: "Plan", icon: icons.plan },
  { href: "/settings", label: "Settings", icon: icons.settings },
];
// the phone's bottom bar keeps the four most used; the rest sit under "More"
const tabs = ["", "/orders", "/products", "/analytics"];

function Icon({
  d,
  className = "h-[19px] w-[19px]",
}: {
  d: string;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={`shrink-0 ${className}`}
      fill="none"
      aria-hidden
    >
      <path
        d={d}
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const isActive = (page: string, href: string) =>
  href ? page.startsWith(href) : !page;

/** How many orders need doing. Reads the demo data, so browser only. */
function OrdersCount({ dot = false }: { dot?: boolean }) {
  use(browser("The demo data lives in this browser."));
  const { orders } = useAdmin();
  const n = orders.filter(needsAction).length;
  if (!n) return null;
  if (dot)
    return (
      <span className="absolute -right-1 -top-0.5 h-[9px] w-[9px] rounded-full bg-blue shadow-[0_0_0_2px_var(--surface)]">
        <span className="sr-only">{n} waiting</span>
      </span>
    );
  return <span className="ml-auto pr-1 text-[13px] font-semibold tabular-nums text-ink">{n}</span>;
}

/** A menu item in the phone's "More" grid. */
const tile = (on: boolean) =>
  `flex h-[84px] flex-col items-center justify-center gap-2 rounded-2xl text-[13.5px] font-medium transition active:scale-[0.97] ${on ? "bg-ink text-white dark:bg-[#f5f5f7] dark:text-[#1d1d1f]" : "bg-black/[0.04] dark:bg-white/[0.08]"}`;

function DemoNote({ onDone }: { onDone?: () => void }) {
  const [sure, setSure] = useState(false);
  return (
    <div className="flex items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-[12.5px] text-muted">
      <span>
        <span className="font-semibold text-ink">Demo data</span> · saved in
        this browser
      </span>
      {sure ? (
        <span className="flex shrink-0 gap-2">
          <button
            type="button"
            className="font-semibold text-[#c4211a] dark:text-[#ff8a80]"
            onClick={() => (resetDemo(), setSure(false), onDone?.())}
          >
            Reset
          </button>
          <button
            type="button"
            className="font-medium"
            onClick={() => setSure(false)}
          >
            Keep
          </button>
        </span>
      ) : (
        <button
          type="button"
          className="shrink-0 font-semibold text-ink/80 hover:text-ink"
          onClick={() => setSure(true)}
        >
          Reset
        </button>
      )}
    </div>
  );
}

export default function AdminShell({
  ours = false,
  children,
}: {
  /** Our own store, opened from HQ. */
  ours?: boolean;
  children: React.ReactNode;
}) {
  const path = usePathname();
  const base = ours ? ownBase : clientBase;
  const page = path.slice(base.length); // "" on the home page, "/orders" and so on elsewhere
  // we don't pay ourselves for a plan
  const menu = ours ? nav.filter((n) => n.href !== "/plan") : nav;
  const home = { href: base, label: ours ? "Our store home" : "Admin home", client: !ours };
  const [more, setMore] = useState(false);
  const inMore = !tabs.some((t) => isActive(page, t));
  // on a single order or product, the tab bar steps aside for that screen's own action bar (like the Shopify app)
  const detail =
    page.startsWith("/orders/view") ||
    page.startsWith("/orders/new") ||
    page.startsWith("/products/bulk") ||
    page.startsWith("/orders/abandoned") ||
    page.startsWith("/products/edit");

  // close the "More" sheet after moving to another page
  useEffect(() => {
    const t = setTimeout(() => setMore(false), 0);
    return () => clearTimeout(t);
  }, [path]);

  // the page behind stays still while the menu is open
  useEffect(() => {
    if (!more) return;
    const was = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = was;
    };
  }, [more]);

  return (
    <HomeLink value={home}>
    <div
      className={`admin-root min-h-screen bg-surface text-ink print:bg-[#fff] ${
        detail
          ? "[--tabbar:env(safe-area-inset-bottom)] [--toast:calc(84px+env(safe-area-inset-bottom))]"
          : "[--tabbar:calc(64px+env(safe-area-inset-bottom))] [--toast:calc(76px+env(safe-area-inset-bottom))]"
      } md:[--tabbar:0px]`}
    >
      {/* sidebar (computer) */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[232px] flex-col overflow-y-auto overflow-x-hidden [scrollbar-width:none] border-r border-line bg-surface px-3 pb-3 pt-5 md:flex print:!hidden">
        <Link
          href={base}
          aria-label={home.label}
          className={ours ? "mb-6 flex items-end gap-2.5 px-2.5" : "mb-5 block px-2.5"}
        >
          {ours ? <Logo /> : <StoreMark />}
          <span className={`whitespace-nowrap text-[12px] font-medium text-muted ${ours ? "mb-[1px]" : "mt-0.5 block"}`}>
            {ours ? "Store" : "Admin by Tech2Buddy"}
          </span>
        </Link>
        {ours && (
          <Link
            href="/hq"
            className="mb-2 flex h-10 shrink-0 items-center gap-3 rounded-xl px-2.5 text-[14px] font-medium text-ink/65 transition hover:bg-black/[0.04] hover:text-ink dark:hover:bg-white/[0.06]"
          >
            <Icon d="M14.5 5.5 8 12l6.5 6.5" />
            Back to HQ
          </Link>
        )}
        <button
          type="button"
          onClick={openSearch}
          className="mb-3 flex h-10 shrink-0 items-center gap-2.5 rounded-xl bg-black/[0.045] px-2.5 text-[14px] text-muted transition hover:bg-black/[0.07] dark:bg-white/[0.07] dark:hover:bg-white/[0.1]"
        >
          <Icon d={icons.search} />
          Search
          <kbd className="ml-auto font-sans text-[12px]">Ctrl K</kbd>
        </button>
        <nav className="flex flex-col gap-0.5" aria-label="Admin">
          {menu.map((n) => {
            const on = isActive(page, n.href);
            return (
              <IfAllowed key={n.href} href={base + n.href}>
              <Link
                href={base + n.href}
                aria-current={on ? "page" : undefined}
                className={`flex h-10 items-center gap-3 rounded-xl px-2.5 text-[14px] font-medium transition ${
                  on
                    ? "bg-white text-ink shadow-[0_0_0_1px_var(--line),0_1px_2px_rgba(0,0,0,0.04)]"
                    : "text-ink/65 hover:bg-black/[0.04] hover:text-ink dark:hover:bg-white/[0.06]"
                }`}
              >
                <Icon d={n.icon} />
                {n.label}
                {n.href === "/orders" && (
                  <Suspense fallback={null}>
                    <OrdersCount />
                  </Suspense>
                )}
              </Link>
              </IfAllowed>
            );
          })}
        </nav>
        <div className="mt-auto space-y-1 border-t border-line pt-3">
          <Suspense fallback={null}>
            <DemoNote />
          </Suspense>
          <div className="flex items-center justify-between px-1">
            {ours ? (
            <Link
              href="/store"
              className="flex h-9 items-center gap-1.5 rounded-lg px-1.5 text-[13px] font-medium text-ink/70 transition hover:text-ink"
            >
              View store
              <svg
                viewBox="0 0 16 16"
                className="h-3 w-3"
                fill="none"
                aria-hidden
              >
                <path
                  d="M5 11 11 5M6 5h5v5"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </Link>
            ) : (
              <span className="px-1.5 text-[13px] font-medium text-ink/70">Dark mode</span>
            )}
            <ThemeToggle className="!h-9 !w-9 text-ink/70 hover:bg-black/[0.05] dark:hover:bg-white/[0.08]" />
          </div>
        </div>
      </aside>

      <main className="min-w-0 md:pl-[232px] print:pl-0">{children}</main>

      {/* bottom tab bar (phone) */}
      <nav
        aria-label="Admin"
        className={`admin-tabbar fixed inset-x-0 bottom-0 z-40 grid-cols-5 ${detail ? "hidden" : "grid"} border-t border-line bg-surface/75 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl backdrop-saturate-150 md:hidden print:hidden`}
      >
        {menu
          .filter((n) => tabs.includes(n.href))
          .map((n) => {
            const on = isActive(page, n.href);
            return (
              <Link
                key={n.href}
                href={base + n.href}
                aria-current={on ? "page" : undefined}
                className={`flex h-16 flex-col items-center justify-center gap-1 text-[11px] font-medium transition active:scale-95 ${on ? "text-ink" : "text-ink/50"}`}
              >
                <span className="relative">
                  <Icon
                    d={n.icon}
                    className={`h-[22px] w-[22px] ${on ? "stroke-[2.1]" : ""}`}
                  />
                  {n.href === "/orders" && (
                    <Suspense fallback={null}>
                      <OrdersCount dot />
                    </Suspense>
                  )}
                </span>
                {n.label}
              </Link>
            );
          })}
        <button
          type="button"
          onClick={() => setMore(true)}
          aria-expanded={more}
          className={`flex h-16 flex-col items-center justify-center gap-1 text-[11px] font-medium transition active:scale-95 ${inMore ? "text-ink" : "text-ink/50"}`}
        >
          <Icon d={icons.more} className="h-[22px] w-[22px] stroke-[3]" />
          More
        </button>
      </nav>

      {more && (
        <div
          className="admin-fade fixed inset-0 z-50 bg-black/40 md:hidden"
          onClick={() => setMore(false)}
        >
          <div
            className="admin-sheet absolute inset-x-0 bottom-0 rounded-t-[28px] bg-white px-3 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-2 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-label="More"
          >
            <div
              className="mx-auto mb-3 h-1 w-10 rounded-full bg-black/15 dark:bg-white/20"
              aria-hidden
            />
            <div className="grid grid-cols-3 gap-2 px-1">
              {menu
                .filter((n) => !tabs.includes(n.href))
                .map((n) => (
                  <IfAllowed key={n.href} href={base + n.href}>
                    <Link href={base + n.href} className={tile(isActive(page, n.href))}>
                      <Icon d={n.icon} className="h-6 w-6" />
                      {n.label}
                    </Link>
                  </IfAllowed>
                ))}
              <button type="button" onClick={() => (setMore(false), openSearch())} className={tile(false)}>
                <Icon d={icons.search} className="h-6 w-6" />
                Search
              </button>
              {ours && (
                <Link href="/store" className={tile(false)}>
                  <Icon d="M7 17 17 7M8 7h9v9" className="h-6 w-6" />
                  View store
                </Link>
              )}
            </div>
            {ours && (
              <Link href="/hq" className="mx-1 mt-2 flex h-12 items-center justify-center gap-1.5 rounded-2xl bg-black/[0.04] text-[15px] font-semibold active:scale-[0.98] dark:bg-white/[0.08]">
                <Icon d="M14.5 5.5 8 12l6.5 6.5" />
                Back to HQ
              </Link>
            )}
            <Suspense fallback={null}>
              <InstallRow />
            </Suspense>
            <div className="mt-2 border-t border-line pt-2">
              <Suspense fallback={null}>
                <DemoNote onDone={() => setMore(false)} />
              </Suspense>
            </div>
          </div>
        </div>
      )}

      <Suspense fallback={null}>
        <Toasts />
        <Search />
        <NewOrderAlerts />
      </Suspense>
    </div>
    </HomeLink>
  );
}
