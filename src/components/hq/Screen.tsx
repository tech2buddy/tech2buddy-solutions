"use client";

import { usePathname } from "next/navigation";
import { Suspense, use } from "react";
import { browser } from "react-dom";
import { hqCanOpen, hqRoleSummary } from "@/lib/hq/access";
import { setHqViewAs, useHqRole } from "@/lib/hq/store";

/** Every HQ page goes in here: it draws only in the browser (demo data) and checks the person's HQ role. */
export default function Screen({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<Loading />}>
      <Guard>{children}</Guard>
    </Suspense>
  );
}

function Guard({ children }: { children: React.ReactNode }) {
  use(browser("HQ's demo data lives in this browser."));
  const { role } = useHqRole();
  const path = usePathname();
  return (
    <>
      {role !== "Founder" && (
        <div className="sticky top-0 z-40 flex items-center justify-center gap-3 bg-ink px-4 py-2 text-[13px] text-white dark:bg-white dark:text-ink">
          <span>
            Previewing as <b>{role}</b>
          </span>
          <button type="button" onClick={() => setHqViewAs("Founder")} className="font-semibold underline underline-offset-2">
            Back to founder
          </button>
        </div>
      )}
      {hqCanOpen(role, path) ? (
        children
      ) : (
        <div className="mx-auto w-full max-w-[640px] px-4 pt-16 text-center md:px-8">
          <p className="text-[22px] font-semibold tracking-tight">Not part of the {role} role</p>
          <p className="mt-2 text-[14px] text-muted">{hqRoleSummary[role]}</p>
        </div>
      )}
    </>
  );
}

export function IfAllowed({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Suspense fallback={children}>
      <Allowed href={href}>{children}</Allowed>
    </Suspense>
  );
}

function Allowed({ href, children }: { href: string; children: React.ReactNode }) {
  use(browser("HQ's demo data lives in this browser."));
  const { role } = useHqRole();
  return hqCanOpen(role, href) ? <>{children}</> : null;
}

function Loading() {
  return (
    <div className="mx-auto w-full max-w-[1120px] px-4 pt-8 md:px-8">
      <div className="h-8 w-48 animate-pulse rounded-lg bg-black/[0.06] dark:bg-white/10" />
      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-24 animate-pulse rounded-2xl bg-black/[0.05] dark:bg-white/[0.06]" />
        ))}
      </div>
    </div>
  );
}
