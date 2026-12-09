"use client";

import { lineTotal } from "@/lib/money";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useDragControls, useReducedMotion } from "motion/react";
import { PowerBank } from "./ProductCard";
import { formatRand, productByCode, products, type Product } from "@/lib/products";
import { waLink } from "@/lib/site";

/**
 * Tap a product, and it opens: a gallery you can swipe, the description, highlights, specs,
 * what's in the box, warranty, and things that go with it.
 * Phones: a sheet that slides up (drag it down to close). Desktop: a two-column window.
 * The address gets #<code>, so a product can be shared as a link and opens straight away.
 */

/* ---------- opening and closing, with a shareable link ---------- */

export function useProductSheet() {
  const [code, setCode] = useState<string | null>(null);
  useEffect(() => {
    const fromHash = () => {
      const h = decodeURIComponent(window.location.hash.slice(1));
      setCode(productByCode(h) ? h : null);
    };
    const t = setTimeout(fromHash, 0);
    window.addEventListener("hashchange", fromHash);
    return () => {
      clearTimeout(t);
      window.removeEventListener("hashchange", fromHash);
    };
  }, []);
  const open = (c: string) => {
    setCode(c);
    history.replaceState(null, "", `#${c}`);
  };
  const close = () => {
    setCode(null);
    history.replaceState(null, "", window.location.pathname + window.location.search);
  };
  return { product: code ? (productByCode(code) ?? null) : null, open, close };
}

/* ---------- the gallery ---------- */

type View = { kind: "hero" | "close" | "info" } | { kind: "photo"; src: string };
const viewName = { hero: "Product", close: "Close-up", info: "Key specs", photo: "Photo" } as const;

function Slide({ p, v, thumb = false }: { p: Product; v: View; thumb?: boolean }) {
  const bg = "bg-[radial-gradient(circle_at_50%_45%,#ffffff,#f2f3f7_70%)]";
  if (v.kind === "photo")
    return (
      <div className="relative h-full w-full overflow-hidden bg-surface">
        <Image src={v.src} alt={thumb ? "" : `${p.name}, photo`} fill sizes={thumb ? "64px" : "(min-width:1024px) 500px, 100vw"} className="object-cover" />
      </div>
    );
  const zoom = v.kind === "close";
  if (v.kind === "info") {
    // the product beside its headline numbers, like a box-art infographic
    const facts = p.specs.slice(0, 3);
    return (
      <div className="light-zone relative grid h-full w-full grid-cols-[1fr_1.1fr] items-center gap-2 overflow-hidden bg-[linear-gradient(160deg,#f4f6ff,#e7ecff)] px-3 sm:px-6">
        <div className="relative h-[70%]">
          {p.image ? (
            <Image src={p.image} alt={thumb ? "" : `${p.name}, key specs`} fill sizes={thumb ? "64px" : "300px"} className="object-contain" />
          ) : (
            <span className="grid h-full place-items-center">
              <PowerBank className="!h-[80%] !w-[56%]" />
            </span>
          )}
        </div>
        {!thumb && (
          <dl className="grid gap-3 sm:gap-5">
            {facts.map(([k, val]) => (
              <div key={k}>
                <dd className="font-display text-[clamp(1.1rem,5vw,1.9rem)] font-semibold leading-none tracking-[-0.03em] text-ink">{val}</dd>
                <dt className="mt-1 text-[11px] font-medium uppercase tracking-[0.12em] text-blue sm:text-[12px]">{k}</dt>
              </div>
            ))}
          </dl>
        )}
        {thumb && <span className="grid gap-1 pr-1">{[0, 1, 2].map((i) => <span key={i} className="h-1 rounded-full bg-blue/40" />)}</span>}
      </div>
    );
  }
  return (
    <div className={`light-zone relative grid h-full w-full place-items-center overflow-hidden ${bg}`}>
      <span aria-hidden className="absolute inset-x-[18%] bottom-[12%] h-[10%] rounded-[50%] bg-black/[0.06] blur-xl" />
      {p.image ? (
        <Image
          src={p.image}
          alt={thumb ? "" : `${p.name}${zoom ? ", close-up" : ""}`}
          fill
          sizes={thumb ? "64px" : "(min-width:1024px) 500px, 100vw"}
          className={`object-contain ${zoom ? "scale-[1.9] p-2" : thumb ? "p-1.5" : "p-8 sm:p-12"}`}
          priority={!thumb && v.kind === "hero"}
        />
      ) : (
        <PowerBank className={zoom ? "!h-[120%] !w-[66%]" : thumb ? "" : "!h-[58%] !w-[32%]"} />
      )}
    </div>
  );
}

function Gallery({ p }: { p: Product }) {
  const views: View[] = [{ kind: "hero" }, { kind: "close" }, { kind: "info" }, ...(p.gallery ?? []).map((src) => ({ kind: "photo" as const, src }))];
  const rail = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);
  const go = (i: number) => {
    const el = rail.current;
    if (el) el.scrollTo({ left: i * el.clientWidth, behavior: "smooth" });
  };
  return (
    <div className="flex h-full flex-col gap-3">
      <div className="relative min-h-0 flex-1 overflow-hidden rounded-[22px]">
        <div
          ref={rail}
          onScroll={(e) => setAt(Math.round(e.currentTarget.scrollLeft / Math.max(1, e.currentTarget.clientWidth)))}
          className="no-scrollbar flex h-full snap-x snap-mandatory overflow-x-auto overflow-y-hidden overscroll-x-contain"
          role="region"
          aria-label={`${p.name} pictures`}
        >
          {views.map((v, i) => (
            <div key={i} className="h-full w-full shrink-0 snap-center">
              <Slide p={p} v={v} />
            </div>
          ))}
        </div>
        <span className={`pointer-events-none absolute left-3 top-3 rounded-full px-2.5 py-1 text-[12px] font-medium backdrop-blur bg-white/80 text-ink/70`}>
          {viewName[views[at]?.kind ?? "hero"]} · {at + 1}/{views.length}
        </span>
        {/* arrows for mouse users */}
        {[-1, 1].map((d) => (
          <button
            key={d}
            type="button"
            onClick={() => go(Math.min(views.length - 1, Math.max(0, at + d)))}
            disabled={d < 0 ? at === 0 : at === views.length - 1}
            aria-label={d < 0 ? "Previous picture" : "Next picture"}
            className={`absolute top-1/2 hidden h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-white/90 shadow-md transition-opacity disabled:opacity-0 lg:grid ${d < 0 ? "left-3" : "right-3"}`}
          >
            {d < 0 ? "←" : "→"}
          </button>
        ))}
      </div>
      <div className="flex justify-center gap-2">
        {views.map((v, i) => (
          <button
            key={i}
            type="button"
            onClick={() => go(i)}
            aria-label={`Show picture ${i + 1}: ${viewName[v.kind]}`}
            aria-current={i === at}
            className={`h-14 w-14 overflow-hidden rounded-xl ring-2 transition-all sm:h-16 sm:w-16 ${i === at ? "ring-blue" : "opacity-60 ring-transparent hover:opacity-100"}`}
          >
            <Slide p={p} v={v} thumb />
          </button>
        ))}
      </div>
    </div>
  );
}

/* ---------- small pieces ---------- */

function Section({ title, children, open = false }: { title: string; children: React.ReactNode; open?: boolean }) {
  return (
    <details open={open} className="group border-t border-line py-1 [&_summary::-webkit-details-marker]:hidden">
      <summary className="flex cursor-pointer list-none items-center justify-between py-3 font-semibold tracking-tight">
        {title}
        <span aria-hidden className="grid h-7 w-7 place-items-center rounded-full bg-surface text-[15px] transition-transform duration-300 group-open:rotate-45">
          +
        </span>
      </summary>
      <div className="pb-4 text-[15px] leading-relaxed text-ink/80">{children}</div>
    </details>
  );
}

function Check() {
  return (
    <svg viewBox="0 0 16 16" className="mt-[3px] h-4 w-4 shrink-0 text-blue" fill="none" aria-hidden>
      <circle cx="8" cy="8" r="8" fill="currentColor" opacity=".12" />
      <path d="m5 8.2 2 2 4-4.4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/* ---------- the sheet ---------- */

export default function ProductSheet({
  p,
  onClose,
  onPick,
  qty,
  setQty,
  basketHref,
}: {
  p: Product | null;
  onClose: () => void;
  onPick: (code: string) => void;
  qty?: number; // shop: how many are in the basket
  setQty?: (n: number) => void; // change it. Left out = a link to buy it in the shop
  basketHref?: string; // pages without their own basket bar: where to check out
}) {
  const reduce = useReducedMotion();
  const drag = useDragControls();
  const scroller = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);
  const [wide, setWide] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const sync = () => setWide(mq.matches);
    const t = setTimeout(() => {
      setMounted(true);
      sync();
    }, 0);
    mq.addEventListener("change", sync);
    return () => {
      clearTimeout(t);
      mq.removeEventListener("change", sync);
    };
  }, []);

  // lock the page behind, close on Escape
  useEffect(() => {
    if (!p) return;
    const html = document.documentElement;
    const prev = html.style.overflow;
    html.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      html.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [p, onClose]);

  // switching to a suggested product: back to the top
  useEffect(() => {
    scroller.current?.scrollTo({ top: 0 });
  }, [p?.code]);

  if (!mounted) return null;

  const pairs = p ? (p.pairsWith ?? []).map(productByCode).filter((x): x is Product => !!x).slice(0, 3) : [];
  const more = pairs.length ? pairs : p ? products.filter((x) => x.code !== p.code).slice(0, 3) : [];

  return createPortal(
    <AnimatePresence>
      {p && (
        <motion.div key="sheet" className="fixed inset-0 z-[70] flex items-end justify-center lg:items-center lg:p-8" data-lenis-prevent>
          <motion.div
            className="absolute inset-0 bg-black/40 backdrop-blur-[3px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={p.name}
            initial={reduce ? { opacity: 0 } : wide ? { opacity: 0, scale: 0.96, y: 20 } : { y: "100%" }}
            animate={reduce ? { opacity: 1 } : wide ? { opacity: 1, scale: 1, y: 0 } : { y: 0 }}
            exit={reduce ? { opacity: 0 } : wide ? { opacity: 0, scale: 0.97, y: 10 } : { y: "100%" }}
            transition={{ type: "spring", stiffness: 340, damping: 34 }}
            drag={wide ? false : "y"}
            dragControls={drag}
            dragListener={false}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.6 }}
            onDragEnd={(_, i) => (i.offset.y > 110 || i.velocity.y > 600) && onClose()}
            className="relative flex max-h-[94dvh] w-full flex-col overflow-hidden rounded-t-[28px] bg-white shadow-[0_40px_100px_-20px_rgba(0,0,0,.45)] lg:h-[min(720px,88vh)] lg:max-w-[1040px] lg:rounded-[32px]"
          >
            {/* drag handle (phones) */}
            <div onPointerDown={(e) => drag.start(e)} className="flex shrink-0 cursor-grab touch-none justify-center pb-1 pt-2.5 lg:hidden">
              <span className="h-1.5 w-10 rounded-full bg-black/15" />
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="absolute right-3 top-3 z-10 grid h-10 w-10 place-items-center rounded-full bg-white/90 text-xl shadow-[0_0_0_1px_rgba(0,0,0,.06)] backdrop-blur dark:bg-[#2c2c2e]/90 transition-colors hover:bg-ink hover:text-white lg:right-4 lg:top-4"
            >
              ×
            </button>

            <div ref={scroller} className="min-h-0 flex-1 overflow-y-auto overscroll-contain lg:flex lg:overflow-hidden">
              {/* pictures */}
              <div className="h-[min(92vw,46dvh)] px-3 pb-1 lg:h-full lg:w-[52%] lg:p-4">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div key={p.code} className="h-full" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
                    <Gallery p={p} />
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* details */}
              <div className="flex flex-col lg:w-[48%]">
                <div className="px-5 pt-4 lg:flex-1 lg:overflow-y-auto lg:px-8 lg:pt-10">
                  <div className="flex items-center gap-2 text-[13px] text-muted">
                    <span>{p.category}</span>
                    <span aria-hidden>·</span>
                    <span className="font-mono text-[12px]">{p.code}</span>
                    {p.badge && <span className="rounded-full bg-[#eef2ff] px-2.5 py-0.5 font-medium text-blue">{p.badge}</span>}
                  </div>
                  <h2 className="mt-2 font-display text-[28px] font-semibold leading-tight tracking-[-0.035em] lg:text-[36px]">{p.name}</h2>
                  <p className="mt-1 text-[15px] text-muted">{p.spec}</p>
                  <p className="mt-3 text-2xl font-semibold tracking-tight">{formatRand(p.price)}</p>

                  <p className="mt-5 text-[15px] leading-relaxed text-ink/80">{p.about}</p>
                  <ul className="mt-5 grid gap-2.5 sm:grid-cols-2">
                    {p.highlights.map((h) => (
                      <li key={h} className="flex gap-2.5 text-[14px] leading-snug">
                        <Check />
                        {h}
                      </li>
                    ))}
                  </ul>

                  <div className="mt-6">
                    <Section title="Specifications" open>
                      <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2.5 text-[14px]">
                        {p.specs.map(([k, v]) => (
                          <div key={k} className="contents">
                            <dt className="text-muted">{k}</dt>
                            <dd className="font-medium">{v}</dd>
                          </div>
                        ))}
                      </dl>
                    </Section>
                    <Section title="What's in the box">
                      <ul className="grid gap-1.5">
                        {p.inBox.map((b) => (
                          <li key={b} className="flex gap-2">
                            <span aria-hidden className="text-ink/30">
                              ▪
                            </span>
                            {b}
                          </li>
                        ))}
                      </ul>
                    </Section>
                    <Section title="Delivery and warranty">
                      <p>
                        Order through the basket and we&apos;ll confirm your order, deliver it or get it ready for you to collect, and send your invoice. Every
                        item is checked before it leaves us and comes with a {p.warranty} warranty.
                      </p>
                      <a href={waLink(`Hi Tech2Buddy, I have a question about the ${p.name} (${p.code}).`)} target="_blank" rel="noreferrer" className="mt-2 inline-block font-medium text-blue">
                        Ask us about this product →
                      </a>
                    </Section>
                  </div>

                  {more.length > 0 && (
                    <div className="border-t border-line pb-6 pt-5">
                      <p className="font-semibold tracking-tight">Goes well with</p>
                      <div className="mt-3 grid grid-cols-3 gap-2">
                        {more.map((x) => (
                          <button key={x.code} type="button" onClick={() => onPick(x.code)} className="group rounded-2xl bg-surface p-2 text-left transition-colors hover:bg-[#eef2ff]">
                            <span className="block aspect-square overflow-hidden rounded-xl">
                              <Slide p={x} v={{ kind: "hero" }} thumb />
                            </span>
                            <span className="mt-1.5 block truncate text-[12px] font-medium">{x.name}</span>
                            <span className="block text-[12px] text-muted">{formatRand(x.price)}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* the buy bar: stays at the bottom while you read */}
                <div className="sticky bottom-0 flex items-center gap-3 border-t border-line bg-white/95 px-5 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur lg:static lg:px-8 lg:py-4">
                  <div className="min-w-0 flex-1">
                    <p className="text-[12px] text-muted">{setQty && qty ? `${qty} in your basket` : "Price"}</p>
                    <p className="text-lg font-semibold tracking-tight">{formatRand(lineTotal(p.price, Math.max(1, qty ?? 0)))}</p>
                  </div>
                  {setQty && qty && basketHref ? (
                    <a href={basketHref} className="flex h-12 items-center rounded-full bg-ink px-5 text-[15px] font-medium text-white transition-colors hover:bg-blue">
                      Checkout →
                    </a>
                  ) : null}
                  {setQty ? (
                    qty ? (
                      <div className="flex h-12 items-center rounded-full bg-surface p-1 text-[15px] font-medium">
                        <button type="button" aria-label={`One less ${p.name}`} onClick={() => setQty(qty - 1)} className="grid h-10 w-10 place-items-center rounded-full hover:bg-white">
                          −
                        </button>
                        <span className="w-8 text-center tabular-nums" aria-live="polite">
                          {qty}
                        </span>
                        <button type="button" aria-label={`One more ${p.name}`} onClick={() => setQty(qty + 1)} className="grid h-10 w-10 place-items-center rounded-full hover:bg-white">
                          +
                        </button>
                      </div>
                    ) : (
                      <button type="button" onClick={() => setQty(1)} className="h-12 rounded-full bg-ink px-6 text-[15px] font-medium text-white transition-colors hover:bg-blue">
                        Add to basket
                      </button>
                    )
                  ) : (
                    <a href={`/store/shop#${p.code}`} className="flex h-12 items-center rounded-full bg-blue px-6 text-[15px] font-medium text-white transition-colors hover:bg-ink">
                      Buy online
                    </a>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
