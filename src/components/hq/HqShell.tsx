"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, use, useEffect, useState } from "react";
import { browser } from "react-dom";
import { waiting } from "@/lib/hq/figures";
import { resetHq, useHq } from "@/lib/hq/store";
import { HomeLink } from "@/components/admin/ui";
import Toasts from "@/components/admin/Toasts";
import { Logo } from "@/components/Nav";
import { ThemeToggle } from "@/components/Theme";
import { hqNav } from "./nav";
import { IfAllowed } from "./Screen";
import Search, { openSearch } from "./Search";

/** The frame around HQ: the same look as the seller admin, with HQ's own menu and nothing that leads to a store's admin. */

const tabs = hqNav.filter((n) => n.tab);
const rest = hqNav.filter((n) => !n.tab);
const searchIcon = "M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13Zm4.6-1.9L20 20";
const home = { href: "/hq", label: "Tech2Buddy HQ home" };

function Icon({ d, className = "h-[19px] w-[19px]" }: { d: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={`shrink-0 ${className}`} fill="none" aria-hidden>
      <path d={d} stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const tile = (on: boolean) =>
  `flex h-[84px] flex-col items-center justify-center gap-2 rounded-2xl text-[13.5px] font-medium transition active:scale-[0.97] ${on ? "bg-ink text-white dark:bg-[#f5f5f7] dark:text-[#1d1d1f]" : "bg-black/[0.04] dark:bg-white/[0.08]"}`;
const isActive = (path: string, href: string) => (href === "/hq" ? path === "/hq" : path.startsWith(href));

/** How many things wait behind a menu item. */
function Count({ href, dot = false }: { href: string; dot?: boolean }) {
  use(browser("HQ's demo data lives in this browser."));
  const s = useHq();
  const [now] = useState(() => Date.now());
  const w = waiting(s, now);
  const safety = w.checks + w.cases + w.privacy;
  const by: Record<string, number> = { "/hq/support": w.tickets, "/hq/money": w.failed + w.splits, "/hq/system": w.jobs + w.down, "/hq/safety": safety, "/hq/leads": w.leads, more: w.jobs + w.down + safety + w.leads };
  const n = by[href] ?? 0;
  if (!n) return null;
  return dot ? (
    <span className="absolute -right-1 -top-0.5 h-[9px] w-[9px] rounded-full bg-blue shadow-[0_0_0_2px_var(--surface)]">
      <span className="sr-only">{n} waiting</span>
    </span>
  ) : (
    <span className="ml-auto pr-1 text-[13px] font-semibold tabular-nums text-ink">{n}</span>
  );
}

function DemoNote() {
  const [sure, setSure] = useState(false);
  return (
    <div className="flex items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-[12.5px] text-muted">
      <span>
        <span className="font-semibold text-ink">Demo data</span> · made up
      </span>
      {sure ? (
        <span className="flex shrink-0 gap-2">
          <button type="button" className="font-semibold text-[#c4211a] dark:text-[#ff8a80]" onClick={() => (resetHq(), setSure(false))}>
            Reset
          </button>
          <button type="button" className="font-medium" onClick={() => setSure(false)}>
            Keep
          </button>
        </span>
      ) : (
        <button type="button" className="shrink-0 font-semibold text-ink/80 hover:text-ink" onClick={() => setSure(true)}>
          Reset
        </button>
      )}
    </div>
  );
}

export default function HqShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const [more, setMore] = useState(false);
  const inMore = !tabs.some((t) => isActive(path, t.href));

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
      <div className="admin-root min-h-screen bg-surface text-ink [--tabbar:calc(64px+env(safe-area-inset-bottom))] [--toast:calc(76px+env(safe-area-inset-bottom))] md:[--tabbar:0px]">
        <aside className="fixed inset-y-0 left-0 z-30 hidden w-[232px] flex-col overflow-y-auto border-r border-line bg-surface px-3 pb-3 pt-5 [scrollbar-width:none] md:flex">
          <Link href="/hq" aria-label={home.label} className="mb-6 flex items-end gap-2.5 px-2.5">
            <Logo />
            <span className="mb-[1px] text-[12px] font-semibold text-ink">HQ</span>
          </Link>
          <button
            type="button"
            onClick={openSearch}
            className="mb-3 flex h-10 shrink-0 items-center gap-2.5 rounded-xl bg-black/[0.045] px-2.5 text-[14px] text-muted transition hover:bg-black/[0.07] dark:bg-white/[0.07] dark:hover:bg-white/[0.1]"
          >
            <Icon d={searchIcon} />
            Search
            <kbd className="ml-auto font-sans text-[12px]">Ctrl K</kbd>
          </button>
          <nav className="flex flex-col gap-0.5" aria-label="HQ">
            {hqNav.map((n) => {
              const on = isActive(path, n.href);
              return (
                <IfAllowed key={n.href} href={n.href}>
                  <Link
                    href={n.href}
                    aria-current={on ? "page" : undefined}
                    className={`flex h-10 items-center gap-3 rounded-xl px-2.5 text-[14px] font-medium transition ${
                      on ? "bg-white text-ink shadow-[0_0_0_1px_var(--line),0_1px_2px_rgba(0,0,0,0.04)]" : "text-ink/65 hover:bg-black/[0.04] hover:text-ink dark:hover:bg-white/[0.06]"
                    }`}
                  >
                    <Icon d={n.icon} />
                    {n.label}
                    <Suspense fallback={null}>
                      <Count href={n.href} />
                    </Suspense>
                  </Link>
                </IfAllowed>
              );
            })}
          </nav>
          <div className="mt-auto space-y-1 border-t border-line pt-3">
            <DemoNote />
            <div className="flex items-center justify-between pl-2.5 pr-1">
              <span className="text-[13px] font-medium text-ink/70">Dark mode</span>
              <ThemeToggle className="!h-9 !w-9 text-ink/70 hover:bg-black/[0.05] dark:hover:bg-white/[0.08]" />
            </div>
          </div>
        </aside>

        <main className="min-w-0 md:pl-[232px]">{children}</main>

        <nav aria-label="HQ" className="admin-tabbar fixed inset-x-0 bottom-0 z-40 flex border-t border-line bg-surface/75 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl backdrop-saturate-150 md:hidden">
          {tabs.map((n) => {
            const on = isActive(path, n.href);
            return (
              <IfAllowed key={n.href} href={n.href}>
                <Link
                  href={n.href}
                  aria-current={on ? "page" : undefined}
                  className={`flex h-16 flex-1 flex-col items-center justify-center gap-1 text-[11px] font-medium transition active:scale-95 ${on ? "text-ink" : "text-ink/50"}`}
                >
                  <span className="relative">
                    <Icon d={n.icon} className={`h-[22px] w-[22px] ${on ? "stroke-[2.1]" : ""}`} />
                    <Suspense fallback={null}>
                      <Count href={n.href} dot />
                    </Suspense>
                  </span>
                  {n.label}
                </Link>
              </IfAllowed>
            );
          })}
          <button
            type="button"
            onClick={() => setMore(true)}
            aria-expanded={more}
            className={`flex h-16 flex-1 flex-col items-center justify-center gap-1 text-[11px] font-medium transition active:scale-95 ${inMore ? "text-ink" : "text-ink/50"}`}
          >
            <span className="relative">
              <Icon d="M5 12h.01M12 12h.01M19 12h.01" className="h-[22px] w-[22px] stroke-[3]" />
              <Suspense fallback={null}>
                <Count href="more" dot />
              </Suspense>
            </span>
            More
          </button>
        </nav>

        {more && (
          <div className="admin-fade fixed inset-0 z-50 bg-black/40 md:hidden" onClick={() => setMore(false)}>
            <div
              className="admin-sheet absolute inset-x-0 bottom-0 rounded-t-[28px] bg-white px-3 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-2 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-label="More"
            >
              <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-black/15 dark:bg-white/20" aria-hidden />
              <div className="grid grid-cols-3 gap-2 px-1">
                {rest.map((n) => (
                  <IfAllowed key={n.href} href={n.href}>
                    <Link href={n.href} className={tile(isActive(path, n.href))}>
                      <span className="relative">
                        <Icon d={n.icon} className="h-6 w-6" />
                        <Suspense fallback={null}>
                          <Count href={n.href} dot />
                        </Suspense>
                      </span>
                      {n.label}
                    </Link>
                  </IfAllowed>
                ))}
                <button type="button" onClick={() => (setMore(false), openSearch())} className={tile(false)}>
                  <Icon d={searchIcon} className="h-6 w-6" />
                  Search
                </button>
              </div>
              <div className="mt-2 border-t border-line pt-2">
                <DemoNote />
              </div>
            </div>
          </div>
        )}

        <Suspense fallback={null}>
          <Toasts />
          <Search />
        </Suspense>
      </div>
    </HomeLink>
  );
}
