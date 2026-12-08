"use client";

import PageTag from "./PageTag";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { RevealLines, FadeUp } from "./Reveal";
import { ProductBody, Price, cardCls } from "./ProductCard";
import { products, formatRand, type Product } from "@/lib/products";
import { waLink } from "@/lib/site";
import ProductSheet, { useProductSheet } from "./ProductSheet";

const KEY = "t2b-basket";
const categories = [
  "All",
  ...Array.from(new Set(products.map((p) => p.category))),
] as const;
const sorts = [
  { id: "featured", label: "Featured" },
  { id: "low", label: "Price: low to high" },
  { id: "high", label: "Price: high to low" },
] as const;
type SortId = (typeof sorts)[number]["id"];
type Basket = Record<string, number>; // product code -> quantity

const byCode = (code: string) => products.find((p) => p.code === code);

function Stepper({
  qty,
  onChange,
  name,
}: {
  qty: number;
  onChange: (n: number) => void;
  name: string;
}) {
  return (
    <div className="flex h-10 items-center justify-between rounded-full bg-surface p-1 text-[15px] font-medium">
      <button
        type="button"
        aria-label={`One less ${name}`}
        onClick={() => onChange(qty - 1)}
        className="grid h-8 w-8 place-items-center rounded-full transition-colors hover:bg-white"
      >
        −
      </button>
      <span className="w-7 text-center tabular-nums" aria-live="polite">
        {qty}
      </span>
      <button
        type="button"
        aria-label={`One more ${name}`}
        onClick={() => onChange(qty + 1)}
        className="grid h-8 w-8 place-items-center rounded-full transition-colors hover:bg-white"
      >
        +
      </button>
    </div>
  );
}

function ShopCard({
  p,
  qty,
  setQty,
  onOpen,
}: {
  p: Product;
  qty: number;
  setQty: (n: number) => void;
  onOpen: () => void;
}) {
  return (
    <div className={cardCls}>
      {/* tap the product to see everything about it */}
      <button type="button" onClick={onOpen} aria-label={`${p.name}: see details`} className="flex flex-col text-left">
        <ProductBody p={p} />
      </button>
      <div className="mt-auto flex flex-col gap-2.5 pt-3 sm:h-10 sm:flex-row sm:items-center sm:justify-between sm:pt-8">
        <Price p={p} />
        {qty > 0 ? (
          <Stepper qty={qty} onChange={setQty} name={p.name} />
        ) : (
          <button
            type="button"
            onClick={() => setQty(1)}
            className="h-10 rounded-full bg-ink px-5 text-[14px] font-medium text-white transition-colors duration-300 hover:bg-blue"
          >
            Add<span className="hidden sm:inline"> to basket</span>
          </button>
        )}
      </div>
    </div>
  );
}

export default function Shop() {
  const reduce = useReducedMotion();
  const [cat, setCat] = useState<string>("All");
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<SortId>("featured");
  const [basket, setBasket] = useState<Basket>({});
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const sheet = useProductSheet();

  // Remember the basket on this device, so a refresh doesn't empty it.
  useEffect(() => {
    const t = setTimeout(() => {
      try {
        const saved = JSON.parse(localStorage.getItem(KEY) || "{}") as Basket;
        setBasket(
          Object.fromEntries(
            Object.entries(saved).filter(([c, n]) => byCode(c) && n > 0),
          ),
        );
      } catch {}
      // links like /store/shop?cat=Audio open on that category
      const wanted = new URLSearchParams(window.location.search).get("cat");
      if (wanted && (categories as readonly string[]).includes(wanted)) setCat(wanted);
      setMounted(true);
    }, 0);
    return () => clearTimeout(t);
  }, []);

  const setQty = (code: string, n: number) =>
    setBasket((b) => {
      const next = { ...b };
      if (n <= 0) delete next[code];
      else next[code] = Math.min(n, 99);
      try {
        localStorage.setItem(KEY, JSON.stringify(next));
      } catch {}
      return next;
    });

  const shown = useMemo(() => {
    const term = q.trim().toLowerCase();
    const list = products.filter(
      (p) =>
        (cat === "All" || p.category === cat) &&
        (!term ||
          `${p.name} ${p.spec} ${p.category}`.toLowerCase().includes(term)),
    );
    if (sort === "low") return [...list].sort((a, b) => a.price - b.price);
    if (sort === "high") return [...list].sort((a, b) => b.price - a.price);
    return list;
  }, [cat, q, sort]);

  const lines = Object.entries(basket)
    .map(([code, n]) => ({ p: byCode(code)!, n }))
    .filter((l) => l.p);
  const count = lines.reduce((s, l) => s + l.n, 0);
  const total = lines.reduce((s, l) => s + l.n * l.p.price, 0);
  return (
    <section className="mx-auto max-w-[1280px] px-5 pt-32 md:px-8 md:pt-40">
      <PageTag page="shop" />
      <div className="mt-5 flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <h1 className="h-section">
          <RevealLines
            lines={[
              "Shop the",
              <span key="2" className="text-muted">
                full range.
              </span>,
            ]}
          />
        </h1>
      </div>

      {/* Filters */}
      <FadeUp className="mt-10 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] lg:mx-0 lg:px-0">
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCat(c)}
              aria-pressed={cat === c}
              className={`relative h-10 shrink-0 rounded-full px-4 text-[14px] font-medium transition-colors duration-300 ${cat === c ? "text-white" : "bg-surface text-ink/70 hover:text-ink"}`}
            >
              {cat === c && (
                <motion.span
                  layoutId="shop-cat"
                  className="absolute inset-0 rounded-full bg-ink"
                  transition={{ type: "spring", stiffness: 420, damping: 34 }}
                />
              )}
              <span className="relative">{c}</span>
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <label className="relative flex-1 lg:w-64 lg:flex-none">
            <span className="sr-only">Search products</span>
            <svg
              viewBox="0 0 16 16"
              className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
              fill="none"
              aria-hidden
            >
              <circle
                cx="7"
                cy="7"
                r="4.5"
                stroke="currentColor"
                strokeWidth="1.6"
              />
              <path
                d="m10.5 10.5 3 3"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </svg>
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search"
              className="h-10 w-full rounded-full bg-surface pl-10 pr-4 text-[15px] outline-none ring-blue/40 transition-shadow placeholder:text-muted focus:ring-2"
            />
          </label>
          <label>
            <span className="sr-only">Sort</span>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as SortId)}
              className="h-10 cursor-pointer rounded-full bg-surface px-4 text-[14px] font-medium outline-none ring-blue/40 focus:ring-2"
            >
              {sorts.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </FadeUp>

      <p className="mt-6 text-[13px] text-muted" aria-live="polite">
        {shown.length} {shown.length === 1 ? "product" : "products"}
      </p>

      {/* Grid */}
      <motion.div
        layout={!reduce}
        className="mt-4 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3"
      >
        <AnimatePresence mode="popLayout" initial={false}>
          {shown.map((p) => (
            <motion.div
              key={p.code}
              className="h-full"
              layout={!reduce}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.35, ease: [0.2, 0.8, 0.2, 1] }}
            >
              <ShopCard
                p={p}
                qty={basket[p.code] ?? 0}
                setQty={(n) => setQty(p.code, n)}
                onOpen={() => sheet.open(p.code)}
              />
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>
      {shown.length === 0 && (
        <div className="panel mt-4 px-6 py-16 text-center">
          <p className="text-lg font-semibold">Nothing matches that yet.</p>
          <p className="mt-2 text-muted">
            Looking for something we don&apos;t list?{" "}
            <a
              href={waLink(`Hi Tech2Buddy, do you stock ${q || "this"}?`)}
              target="_blank"
              rel="noreferrer"
              className="font-medium text-blue"
            >
              Ask us on WhatsApp
            </a>
            , we can usually source it.
          </p>
        </div>
      )}

      <ProductSheet
        p={sheet.product}
        onClose={sheet.close}
        onPick={sheet.open}
        qty={sheet.product ? (basket[sheet.product.code] ?? 0) : 0}
        setQty={(n) => sheet.product && setQty(sheet.product.code, n)}
      />

      {/* Basket: a bar that rises once something's in it, and opens into the order.
          Portalled to <body> so page-transition transforms can't pin it to the page instead of the screen. */}
      {mounted &&
        createPortal(
          <AnimatePresence>
            {count > 0 && (
              <motion.div
                initial={{ y: 120, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 120, opacity: 0 }}
                transition={{ type: "spring", stiffness: 320, damping: 30 }}
                className="fixed inset-x-0 bottom-[88px] z-40 px-4 lg:bottom-6"
              >
                <div className="mx-auto max-w-[560px] overflow-hidden rounded-[28px] bg-ink text-white shadow-[0_30px_80px_-20px_rgba(0,0,0,.5)]">
                  <AnimatePresence initial={false}>
                    {open && (
                      <motion.ul
                        initial={{ height: 0 }}
                        animate={{ height: "auto" }}
                        exit={{ height: 0 }}
                        transition={{
                          duration: 0.35,
                          ease: [0.65, 0, 0.35, 1],
                        }}
                        className="max-h-[50vh] overflow-y-auto"
                      >
                        {lines.map((l) => (
                          <li
                            key={l.p.code}
                            className="flex items-center justify-between gap-4 border-b border-white/10 px-5 py-3 text-[14px]"
                          >
                            <span className="min-w-0 truncate">
                              {l.p.name}
                              <span className="ml-2 text-white/50">
                                {formatRand(l.p.price)}
                              </span>
                            </span>
                            <span className="flex shrink-0 items-center gap-1">
                              <button
                                type="button"
                                aria-label={`One less ${l.p.name}`}
                                onClick={() => setQty(l.p.code, l.n - 1)}
                                className="grid h-7 w-7 place-items-center rounded-full bg-white/10 hover:bg-white/20"
                              >
                                −
                              </button>
                              <span className="w-6 text-center tabular-nums">
                                {l.n}
                              </span>
                              <button
                                type="button"
                                aria-label={`One more ${l.p.name}`}
                                onClick={() => setQty(l.p.code, l.n + 1)}
                                className="grid h-7 w-7 place-items-center rounded-full bg-white/10 hover:bg-white/20"
                              >
                                +
                              </button>
                            </span>
                          </li>
                        ))}
                      </motion.ul>
                    )}
                  </AnimatePresence>
                  <div className="flex items-center justify-between gap-3 p-2 pl-5">
                    <button
                      type="button"
                      onClick={() => setOpen((o) => !o)}
                      aria-expanded={open}
                      className="flex items-center gap-3 text-left"
                    >
                      <span className="grid h-8 min-w-8 place-items-center rounded-full bg-blue px-2 text-[13px] font-semibold tabular-nums">
                        {count}
                      </span>
                      <span>
                        <span className="block text-[15px] font-semibold tabular-nums">
                          {formatRand(total)}
                        </span>
                        <span className="block whitespace-nowrap text-[12px] text-white/55">
                          {open ? "Hide basket" : "View basket"}
                        </span>
                      </span>
                    </button>
                    <Link
                      href="/store/checkout"
                      className="flex h-12 shrink-0 items-center gap-2 whitespace-nowrap rounded-full bg-white px-5 text-[15px] font-semibold text-ink transition-colors hover:bg-blue hover:text-white"
                    >
                      Checkout <span aria-hidden>→</span>
                    </Link>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </section>
  );
}
