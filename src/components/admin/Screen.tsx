"use client";

import { usePathname } from "next/navigation";
import { Suspense, use } from "react";
import { browser } from "react-dom";
import { setViewAs, useRole } from "@/lib/admin/store";
import { canOpen, roleSummary } from "@/lib/admin/roles";

/**
 * Every admin screen reads the demo data saved in this browser, so it renders only in the browser.
 * Wrap each page's screen in this; the page itself still renders, so navigation stays instant.
 * It also keeps staff out of pages their role doesn't include.
 */
export default function Screen({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<Loading />}>
      <BrowserOnly>{children}</BrowserOnly>
    </Suspense>
  );
}

function BrowserOnly({ children }: { children: React.ReactNode }) {
  use(browser("The demo data lives in this browser."));
  const { role } = useRole();
  const path = usePathname();
  return (
    <>
      {role !== "Owner" && (
        <div className="sticky top-0 z-40 flex items-center justify-center gap-3 bg-ink px-4 py-2 text-[13px] text-white dark:bg-white dark:text-ink print:hidden">
          <span>
            Previewing as a <b>{role}</b>
          </span>
          <button type="button" onClick={() => setViewAs("Owner")} className="font-semibold underline underline-offset-2">
            Back to owner
          </button>
        </div>
      )}
      {canOpen(role, path) ? (
        children
      ) : (
        <div className="mx-auto w-full max-w-[640px] px-4 pt-16 text-center md:px-8">
          <p className="text-[22px] font-semibold tracking-tight">Not part of the {role} role</p>
          <p className="mt-2 text-[14px] text-muted">{roleSummary[role]} Ask the store owner if you need this page.</p>
        </div>
      )}
    </>
  );
}

/** Shows its child only if the current role may open `href` (used for the menu). */
export function IfAllowed({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Suspense fallback={children}>
      <Allowed href={href}>{children}</Allowed>
    </Suspense>
  );
}

function Allowed({ href, children }: { href: string; children: React.ReactNode }) {
  use(browser("The demo data lives in this browser."));
  const { role } = useRole();
  return canOpen(role, href) ? <>{children}</> : null;
}

function Loading() {
  return (
    <div className="mx-auto w-full max-w-[1120px] px-4 pt-8 md:px-8">
      <div className="h-8 w-48 animate-pulse rounded-lg bg-black/[0.06] dark:bg-white/10" />
      <div className="mt-6 grid gap-3 sm:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-24 animate-pulse rounded-2xl bg-black/[0.05] dark:bg-white/[0.06]"
          />
        ))}
      </div>
    </div>
  );
}
