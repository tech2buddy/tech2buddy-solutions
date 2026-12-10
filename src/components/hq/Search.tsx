"use client";

import { usePathname, useRouter } from "next/navigation";
import { use, useEffect, useState } from "react";
import { browser } from "react-dom";
import { hqCanOpen } from "@/lib/hq/access";
import { useHq, useHqRole } from "@/lib/hq/store";
import { hqNav } from "./nav";

/** The phone header's search button and the sidebar both send this. */
export const openSearch = () => window.dispatchEvent(new Event("admin-search"));

type Hit = { group: string; label: string; sub?: string; href: string };

/** Find a store, an owner, an order number, a support message or an HQ page. Ctrl+K or ⌘K. */
export default function Search() {
  use(browser("Search reads HQ's demo data in this browser."));
  const s = useHq();
  const { role, allowed } = useHqRole();
  const router = useRouter();
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [at, setAt] = useState(0);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    const show = () => setOpen(true);
    window.addEventListener("keydown", key);
    window.addEventListener("admin-search", show);
    return () => {
      window.removeEventListener("keydown", key);
      window.removeEventListener("admin-search", show);
    };
  }, []);
  useEffect(() => {
    const t = setTimeout(() => (setOpen(false), setQ("")), 0);
    return () => clearTimeout(t);
  }, [path]);

  if (!open) return null;

  const t = q.trim().toLowerCase().replace(/^#/, "");
  const has = (...xs: (string | undefined)[]) => xs.some((x) => x?.toLowerCase().includes(t));
  const pages = hqNav.filter((p) => hqCanOpen(role, p.href)).map((p) => ({ group: "Go to", label: p.label, href: p.href }));
  const storeName = (id: string) => s.stores.find((x) => x.id === id)?.name ?? "";
  const hits: Hit[] = !t
    ? pages
    : [
        ...s.stores
          .filter((x) => has(x.name, x.address, x.domain, x.owner.name, x.owner.email, x.owner.phone.replace(/\s/g, "")))
          .slice(0, 6)
          .map((x) => ({ group: "Stores", label: x.name, sub: x.owner.name, href: `/hq/stores/view?id=${x.id}` })),
        // an order number is enough to find the store; shopper names are never searchable here
        ...(t.length >= 3
          ? s.stores
              .flatMap((x) => x.recent.filter((o) => o.id.includes(t)).map((o) => ({ group: "Orders", label: `#${o.id}`, sub: x.name, href: `/hq/stores/view?id=${x.id}` })))
              .slice(0, 4)
          : []),
        ...(allowed("support")
          ? s.tickets
              .filter((x) => has(x.subject))
              .slice(0, 4)
              .map((x) => ({ group: "Support", label: x.subject, sub: storeName(x.storeId), href: `/hq/support?t=${x.id}` }))
          : []),
        ...(allowed("leads") ? s.leads.filter((x) => has(x.name, x.contact)).slice(0, 4).map((x) => ({ group: "Leads", label: x.name, sub: x.want, href: `/hq/leads?l=${x.id}` })) : []),
        ...pages.filter((p) => has(p.label)),
      ];

  const go = (h: Hit | undefined) => {
    if (!h) return;
    setOpen(false);
    setQ("");
    router.push(h.href);
  };

  return (
    <div className="admin-fade fixed inset-0 z-[80] bg-black/30 px-3 pt-[max(env(safe-area-inset-top),12px)] md:pl-[232px] md:pt-[12vh]" onClick={() => setOpen(false)}>
      <div className="a-card mx-auto w-full max-w-[560px] overflow-hidden rounded-[20px] bg-white dark:bg-[#1c1c1e]" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Search">
        <div className="flex items-center gap-2 border-b border-line px-4">
          <svg viewBox="0 0 20 20" className="h-[18px] w-[18px] shrink-0 text-muted" fill="none" aria-hidden>
            <circle cx="9" cy="9" r="6" stroke="currentColor" strokeWidth="1.8" />
            <path d="m14 14 3.5 3.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
          <input
            autoFocus
            value={q}
            onChange={(e) => (setQ(e.target.value), setAt(0))}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setAt((a) => Math.min(hits.length - 1, a + 1));
              }
              if (e.key === "ArrowUp") {
                e.preventDefault();
                setAt((a) => Math.max(0, a - 1));
              }
              if (e.key === "Enter") go(hits[at]);
              if (e.key === "Escape") setOpen(false);
            }}
            placeholder="Search stores, owners, order numbers"
            aria-label="Search"
            className="h-14 min-w-0 flex-1 bg-transparent text-[16px] outline-none placeholder:text-muted"
          />
          <button type="button" onClick={() => setOpen(false)} className="text-[14px] font-medium text-blue md:hidden">
            Cancel
          </button>
        </div>
        <ul className="a-scroll max-h-[min(60vh,440px)] overflow-y-auto p-1.5">
          {hits.length === 0 && <li className="px-3 py-8 text-center text-[14px] text-muted">Nothing matches “{q}”.</li>}
          {hits.map((h, i) => (
            <li key={`${h.group}${h.href}${h.label}`}>
              {(i === 0 || hits[i - 1].group !== h.group) && <p className="px-3 pb-1 pt-2.5 text-[12px] font-semibold text-muted">{h.group}</p>}
              <button
                type="button"
                onClick={() => go(h)}
                onMouseEnter={() => setAt(i)}
                className={`flex h-11 w-full items-center justify-between gap-3 rounded-xl px-3 text-left text-[14.5px] ${i === at ? "bg-black/[0.05] dark:bg-white/[0.08]" : ""}`}
              >
                <span className="truncate font-medium">{h.label}</span>
                {h.sub && <span className="shrink-0 text-[13px] text-muted">{h.sub}</span>}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
