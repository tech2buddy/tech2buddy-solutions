"use client";

import { usePathname, useRouter } from "next/navigation";
import { use, useEffect, useMemo, useRef, useState } from "react";
import { browser } from "react-dom";
import { customerKey, notify, rand, useAdmin } from "@/lib/admin/store";
import { to } from "@/lib/admin/place";
import { Thumb } from "./ui";

/** Open the search from anywhere (the phone header's search button calls this). */
export const openSearch = () => window.dispatchEvent(new Event("admin-search"));

const pages = [
  { label: "Home", href: to() },
  { label: "Orders", href: to("/orders") },
  { label: "Create order", href: to("/orders/new") },
  { label: "Abandoned checkouts", href: to("/orders/abandoned") },
  { label: "Products", href: to("/products") },
  { label: "Add product", href: to("/products/edit?new=1") },
  { label: "Stock history", href: to("/products?view=history") },
  { label: "Discounts", href: to("/discounts") },
  { label: "Customers", href: to("/customers") },
  { label: "Design your shop", href: to("/design") },
  { label: "Content", href: to("/content") },
  { label: "Analytics", href: to("/analytics") },
  { label: "Payouts", href: to("/payouts") },
  { label: "Settings", href: to("/settings") },
  { label: "Customer emails", href: to("/settings?view=messages") },
];

type Hit = { group: string; label: string; sub?: string; href: string; image?: string };

/** One search box for orders, products, customers and admin pages, like Shopify's. Ctrl+K or ⌘K. */
export function Search() {
  use(browser("Search reads the demo data in this browser."));
  const s = useAdmin();
  const router = useRouter();
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [at, setAt] = useState(0);
  const list = useRef<HTMLUListElement>(null);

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

  const hits = useMemo<Hit[]>(() => {
    const t = q.trim().toLowerCase().replace(/^#/, "");
    if (!t) return pages.slice(0, 7).map((p) => ({ group: "Go to", ...p }));
    const has = (...xs: (string | undefined)[]) => xs.some((x) => x?.toLowerCase().includes(t));
    const orders = s.orders
      .filter((o) => o.id.includes(t) || has(o.customer.name, o.customer.email, o.customer.phone))
      .slice(0, 5)
      .map((o) => ({ group: "Orders", label: `#${o.id} · ${o.customer.name}`, sub: rand(o.total), href: to(`/orders/view?id=${o.id}`) }));
    const products = s.products
      .filter((p) => has(p.name, p.code, p.vendor, p.type, ...(p.tags ?? []), ...(p.variants ?? []).map((v) => v.sku)))
      .slice(0, 5)
      .map((p) => ({ group: "Products", label: p.name, sub: p.code, href: to(`/products/edit?code=${encodeURIComponent(p.code)}`), image: p.image }));
    const seen = new Set<string>();
    const customers = s.orders
      .filter((o) => has(o.customer.name, o.customer.email, o.customer.phone))
      .filter((o) => !seen.has(customerKey(o.customer)) && !!seen.add(customerKey(o.customer)))
      .slice(0, 4)
      .map((o) => ({ group: "Customers", label: o.customer.name, sub: o.customer.email || o.customer.phone, href: to(`/customers?q=${encodeURIComponent(o.customer.email || o.customer.name)}`) }));
    const goto = pages.filter((p) => has(p.label)).map((p) => ({ group: "Go to", ...p }));
    return [...goto, ...orders, ...products, ...customers];
  }, [q, s]);

  const go = (h: Hit | undefined) => {
    if (!h) return;
    setOpen(false);
    setQ("");
    router.push(h.href);
  };

  if (!open) return null;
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
            placeholder="Search orders, products, customers"
            aria-label="Search"
            className="h-14 min-w-0 flex-1 bg-transparent text-[16px] outline-none placeholder:text-muted"
          />
          <button type="button" onClick={() => setOpen(false)} className="text-[14px] font-medium text-blue md:hidden">
            Cancel
          </button>
        </div>
        <ul ref={list} className="a-scroll max-h-[min(60vh,440px)] overflow-y-auto p-1.5">
          {hits.length === 0 && <li className="px-3 py-8 text-center text-[14px] text-muted">Nothing matches “{q}”.</li>}
          {hits.map((h, i) => (
            <li key={`${h.group}${h.href}`}>
              {(i === 0 || hits[i - 1].group !== h.group) && <p className="px-3 pb-1 pt-2.5 text-[12px] font-semibold text-muted">{h.group}</p>}
              <button
                type="button"
                onMouseEnter={() => setAt(i)}
                onClick={() => go(h)}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left ${i === at ? "bg-black/[0.05] dark:bg-white/[0.08]" : ""}`}
              >
                {h.group === "Products" && <Thumb image={h.image} name={h.label} size={32} />}
                <span className="min-w-0 flex-1 truncate text-[14px] font-medium">{h.label}</span>
                {h.sub && <span className="shrink-0 text-[12.5px] text-muted">{h.sub}</span>}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/** A short two-note chime, made in the browser (no sound file). */
function chime() {
  try {
    const ctx = new AudioContext();
    [880, 1318.5].forEach((f, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.frequency.value = f;
      o.type = "sine";
      const t = ctx.currentTime + i * 0.16;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.18, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.5);
      o.connect(g).connect(ctx.destination);
      o.start(t);
      o.stop(t + 0.55);
    });
    setTimeout(() => ctx.close(), 1200);
  } catch {}
}

/**
 * New-order alert: when an order arrives from the shop (not one staff typed in),
 * play a chime, show a message and put the count in the browser tab's title until Orders is opened.
 */
export function NewOrderAlerts() {
  use(browser("Alerts watch the demo data in this browser."));
  const { orders, settings } = useAdmin();
  const path = usePathname();
  const seen = useRef<number | null>(null);
  const [unseen, setUnseen] = useState(0);

  useEffect(() => {
    const top = Math.max(0, ...orders.map((o) => Number(o.id) || 0));
    if (seen.current === null || top <= seen.current) {
      seen.current = Math.max(seen.current ?? 0, top);
      return;
    }
    const before = seen.current;
    seen.current = top;
    const fresh = orders.filter((o) => Number(o.id) > before && o.source !== "manual");
    if (!fresh.length) return;
    notify(`New order #${fresh[0].id} · ${rand(fresh[0].total)} from ${fresh[0].customer.name}`);
    if (settings.alerts?.sound !== false) chime();
    if (!path.startsWith(to("/orders"))) {
      const t = setTimeout(() => setUnseen((n) => n + fresh.length), 0);
      return () => clearTimeout(t);
    }
  }, [orders, settings.alerts?.sound, path]);

  useEffect(() => {
    if (path.startsWith(to("/orders")) && unseen) {
      const t = setTimeout(() => setUnseen(0), 0);
      return () => clearTimeout(t);
    }
  }, [path, unseen]);

  useEffect(() => {
    const base = document.title.replace(/^\(\d+\) /, "");
    document.title = unseen ? `(${unseen}) ${base}` : base;
  }, [unseen, path]);

  return null;
}
