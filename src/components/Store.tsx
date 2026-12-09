"use client";

import { sum } from "@/lib/money";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import StoreHero from "./StoreHero";
import Button from "./Button";
import { FadeUp } from "./Reveal";
import { QuoteDoc } from "./Visuals";
import { PowerBank } from "./ProductCard";
import { openGuide } from "./Guide";
import ProductSheet, { useProductSheet } from "./ProductSheet";
import { products, formatRand, type Product } from "@/lib/products";
import { delivery } from "@/lib/order";
import { useBasket } from "@/lib/basket";

/**
 * The storefront people land on from a shared link, laid out like a clean online store:
 * photo hero, trust bar, shop by category, best sellers with quick add, bundles,
 * a banner for teams, and FAQs.
 */

const byCode = (code: string) => products.find((p) => p.code === code)!;
const GREY = "#f5f5f7";

function Shot({ p, sizes, className = "" }: { p: Product; sizes: string; className?: string }) {
  return (
    <span className={className}>
      <span className="relative grid h-full w-full place-items-center">
        {p.image ? <Image src={p.image} alt="" fill sizes={sizes} className="object-contain" /> : <PowerBank className="h-[72%]! w-[42%]!" />}
      </span>
    </span>
  );
}

function Heading({ title, sub, href, cta }: { title: string; sub?: string; href?: string; cta?: string }) {
  return (
    <div className="flex items-end justify-between gap-4">
      <div>
        <h2 className="text-[26px] font-semibold leading-tight tracking-[-0.03em] sm:text-[34px]">{title}</h2>
        {sub && <p className="mt-1.5 text-[15px] text-muted">{sub}</p>}
      </div>
      {href && (
        <Link href={href} className="group hidden shrink-0 items-center gap-1 text-[15px] font-medium text-ink underline-offset-4 hover:underline sm:inline-flex">
          {cta}
          <span className="transition-transform group-hover:translate-x-0.5">→</span>
        </Link>
      )}
    </div>
  );
}

const icons = {
  truck: "M3 7h11v9H3zM14 10h4l3 3v3h-7M7 19a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3ZM17 19a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z",
  lock: "M6 11V8a6 6 0 1 1 12 0v3M5 11h14v10H5z",
  check: "M12 3 4.5 6v5.5c0 4.6 3.2 8.3 7.5 9.5 4.3-1.2 7.5-4.9 7.5-9.5V6L12 3ZM8.5 12l2.5 2.5 4.5-5",
  chat: "M4 5h16v11H8l-4 4V5Z",
};

function Icon({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden>
      <path d={d} stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const cats = Array.from(new Set(products.map((p) => p.category))).map((c) => ({
  c,
  p: products.find((p) => p.category === c && p.image) ?? products.find((p) => p.category === c)!,
}));

const bundles = [
  { name: "The Desk Setup", line: "Charge everything from one plug, and carry it all safely.", codes: ["T2B-C01", "T2B-X01", "T2B-S01"] },
  { name: "The Commuter", line: "Power, music and protection for the taxi, the train and the lecture hall.", codes: ["T2B-P01", "T2B-A01", "T2B-S02"] },
];

// PLACEHOLDER answers: check each against your real delivery, payment and warranty terms.
const faqs = [
  { q: "How long does delivery take?", a: `Delivery usually takes ${delivery.eta}. It costs ${formatRand(delivery.fee)}, and it's free on orders of ${formatRand(delivery.freeFrom)} or more. You can also collect.` },
  { q: "How can I pay?", a: "You pay on PayFast's secure page: card, Instant EFT, SnapScan, Zapper and more. We never see or store your card details." },
  { q: "Is there a warranty?", a: "Yes. Each product lists its warranty in its details. If something isn't right, get in touch and we'll sort it out." },
  { q: "Can I collect instead?", a: "Yes. Choose Collect at checkout and we'll email and SMS you when your order is ready, with the address." },
  { q: "I'm buying for an office or school. Can I get a quote?", a: "Yes. Request a bulk quote and we'll send pricing for your quantities, with proper invoices for your accounts team." },
];

function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <ul className="divide-y divide-line border-y border-line">
      {faqs.map((f, i) => (
        <li key={f.q}>
          <button type="button" onClick={() => setOpen(open === i ? null : i)} aria-expanded={open === i} className="flex w-full items-center justify-between gap-4 py-5 text-left">
            <span className="text-[16px] font-medium sm:text-[17px]">{f.q}</span>
            <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full transition-transform duration-300 ${open === i ? "rotate-45" : ""}`} aria-hidden>
              <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none">
                <path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
            </span>
          </button>
          <AnimatePresence initial={false}>
            {open === i && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3 }} className="overflow-hidden">
                <p className="max-w-[680px] pb-5 text-[15px] leading-relaxed text-muted">{f.a}</p>
              </motion.div>
            )}
          </AnimatePresence>
        </li>
      ))}
    </ul>
  );
}

function ProductTile({ p, qty, onOpen, onAdd }: { p: Product; qty: number; onOpen: () => void; onAdd: () => void }) {
  return (
    <div className="group flex flex-col">
      <button type="button" onClick={onOpen} aria-label={`${p.name}: see details`} className="relative block aspect-[4/5] overflow-hidden rounded-2xl lg:aspect-[5/4] tint tint-product light-zone" style={{ background: GREY }}>
        {p.badge && (
          <span className={`absolute left-3 top-3 z-10 rounded-full bg-white px-2.5 py-1 text-[11px] font-semibold ${p.badge === "Low stock" ? "text-[#c2410c]" : "text-ink"}`}>{p.badge}</span>
        )}
        <Shot p={p} sizes="(min-width:1024px) 400px, 50vw" className="absolute inset-[14%] transition-transform duration-700 ease-[cubic-bezier(.2,.7,.2,1)] group-hover:scale-[1.06]" />
      </button>
      <button type="button" onClick={onOpen} className="mt-3 text-left">
        <span className="block text-[15px] font-semibold leading-snug sm:text-[16px]">{p.name}</span>
        <span className="mt-0.5 block truncate text-[13px] text-muted">{p.spec}</span>
      </button>
      <div className="mt-2 flex items-center justify-between gap-2">
        <span className="text-[15px] font-semibold sm:text-[16px]">{formatRand(p.price)}</span>
        <button
          type="button"
          onClick={onAdd}
          aria-label={`Add ${p.name} to basket`}
          className={`inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3 text-[13px] font-medium transition-colors hover:border-ink hover:bg-ink hover:text-white ${qty > 0 ? "border-ink bg-ink text-white" : "border-line"}`}
        >
          <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" aria-hidden>
            <path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
          {qty > 0 ? `Added · ${qty}` : "Add"}
        </button>
      </div>
    </div>
  );
}

function Bundle({ b, onAdd, added, onPick }: { b: (typeof bundles)[number]; onAdd: () => void; added: boolean; onPick: (c: string) => void }) {
  const items = b.codes.map(byCode);
  const total = sum(items.map((p) => p.price));
  return (
    <div className="flex h-full flex-col rounded-2xl p-6 sm:p-8 tint tint-product light-zone" style={{ background: GREY }}>
      <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-muted">Bundle · {items.length} items</p>
      <h3 className="mt-2 text-[24px] font-semibold tracking-[-0.025em] sm:text-[28px]">{b.name}</h3>
      <p className="mt-1 max-w-[380px] text-[15px] text-muted">{b.line}</p>
      <div className="mt-6 grid grid-cols-3 gap-2 sm:gap-3">
        {items.map((p) => (
          <button key={p.code} type="button" onClick={() => onPick(p.code)} aria-label={`${p.name}: see details`} className="group relative aspect-square overflow-hidden rounded-xl bg-white">
            <Shot p={p} sizes="160px" className="absolute inset-[14%] transition-transform duration-500 group-hover:scale-[1.06]" />
          </button>
        ))}
      </div>
      <ul className="mt-5 space-y-1 text-[14px]">
        {items.map((p) => (
          <li key={p.code} className="flex justify-between gap-3">
            <span className="truncate text-ink/80">{p.name}</span>
            <span className="tabular-nums text-muted">{formatRand(p.price)}</span>
          </li>
        ))}
      </ul>
      <div className="mt-auto flex items-center justify-between gap-3 border-t border-black/[0.06] pt-5">
        <span className="text-[20px] font-semibold tracking-[-0.02em]">{formatRand(total)}</span>
        {added ? (
          <Link href="/store/checkout" className="inline-flex h-11 items-center rounded-full bg-ink px-5 text-[14px] font-medium text-white transition-colors hover:bg-blue">
            Added ✓ · Checkout →
          </Link>
        ) : (
          <button type="button" onClick={onAdd} className="inline-flex h-11 items-center rounded-full bg-ink px-5 text-[14px] font-medium text-white transition-colors hover:bg-blue">
            Add all {items.length} to basket
          </button>
        )}
      </div>
    </div>
  );
}

/** A small "Added to basket" note that slides up from the bottom. Portalled so it stays fixed to the screen. */
function Toast({ text, onDone }: { text: string | null; onDone: () => void }) {
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    if (!text) return;
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(onDone, 3200);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [text, onDone]);
  return createPortal(
    <AnimatePresence>
      {text && (
        <motion.div
          key={text}
          role="status"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 24 }}
          className="fixed inset-x-3 bottom-20 z-[80] mx-auto flex max-w-[420px] items-center justify-between gap-3 rounded-2xl bg-ink py-3 pl-4 pr-3 text-white shadow-[0_20px_40px_-16px_rgba(0,0,0,.5)] sm:bottom-6"
        >
          <span className="flex min-w-0 items-center gap-2 text-[14px]">
            <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[#10b981] text-[11px]">✓</span>
            <span className="truncate">{text}</span>
          </span>
          <Link href="/store/checkout" className="shrink-0 rounded-full bg-white px-3.5 py-1.5 text-[13px] font-semibold text-ink">
            Checkout
          </Link>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

export default function Store() {
  const sheet = useProductSheet();
  const { basket, setQty, count, ready } = useBasket();
  const [added, setAdded] = useState<string[]>([]);
  const [toast, setToast] = useState<string | null>(null);
  const clearToast = useCallback(() => setToast(null), []);

  const add = (p: Product) => {
    setQty(p.code, (basket[p.code] ?? 0) + 1);
    setToast(`${p.name} added`);
  };
  const addBundle = (b: (typeof bundles)[number]) => {
    b.codes.forEach((c) => setQty(c, (basket[c] ?? 0) + 1));
    setAdded((a) => [...a, b.name]);
    setToast(`${b.name} added`);
  };

  const best = [...products].sort((a, b) => Number(!!b.badge) - Number(!!a.badge));

  const trust = [
    { icon: icons.truck, t: `Free delivery over ${formatRand(delivery.freeFrom)}`, d: `Usually ${delivery.eta}` },
    { icon: icons.lock, t: "Secure checkout", d: "Card, Instant EFT and more via PayFast" },
    { icon: icons.check, t: "Tested before it ships", d: "Every item checked by us" },
    { icon: icons.chat, t: "Help when you need it", d: "Ask Buddy what fits your device", help: true },
  ];

  return (
    <>
      {/* full-width photo hero, under the see-through top bar */}
      <StoreHero />

      <section id="store" className="mx-auto max-w-[1280px] px-5 md:px-8">
        {/* trust bar */}
        <ul className="grid grid-cols-2 gap-x-4 gap-y-5 border-b border-line py-7 lg:grid-cols-4 lg:py-9">
          {trust.map((x) => (
            <li key={x.t} className="flex items-start gap-3">
              <span className="mt-0.5 text-ink">
                <Icon d={x.icon} />
              </span>
              <span className="min-w-0">
                <span className="block text-[14px] font-semibold leading-snug">{x.t}</span>
                {x.help ? (
                  <button type="button" onClick={openGuide} className="mt-0.5 block text-left text-[13px] text-muted underline-offset-2 hover:text-ink hover:underline">
                    {x.d}
                  </button>
                ) : (
                  <span className="mt-0.5 block text-[13px] text-muted">{x.d}</span>
                )}
              </span>
            </li>
          ))}
        </ul>

        {/* shop by category */}
        <section className="mt-12 sm:mt-16" aria-labelledby="cats">
          <FadeUp>
            <div id="cats">
              <Heading title="Shop by category" href="/store/shop" cta="View all" />
            </div>
          </FadeUp>
          <ul className="mt-6 grid grid-cols-3 gap-3 sm:gap-4 lg:grid-cols-6">
            {cats.map(({ c, p }) => (
              <li key={c}>
                <Link href={`/store/shop?cat=${encodeURIComponent(c)}`} className="group block">
                  <span className="relative block aspect-square overflow-hidden rounded-2xl tint tint-product light-zone" style={{ background: GREY }}>
                    <Shot p={p} sizes="(min-width:1024px) 200px, 33vw" className="absolute inset-[16%] transition-transform duration-700 ease-[cubic-bezier(.2,.7,.2,1)] group-hover:scale-[1.08]" />
                  </span>
                  <span className="mt-2.5 flex items-center gap-1 text-[14px] font-medium sm:text-[15px]">
                    {c}
                    <span className="text-muted transition-transform group-hover:translate-x-0.5">→</span>
                  </span>
                </Link>
              </li>
            ))}
            <li>
              <Link href="/business" className="group block">
                <span className="grid aspect-square place-items-center rounded-2xl bg-ink text-white">
                  <svg viewBox="0 0 24 24" className="h-9 w-9 transition-transform duration-500 group-hover:scale-110" fill="none" aria-hidden>
                    <path d="M4 20V8l8-4 8 4v12M9 20v-5h6v5M8 10h.01M12 10h.01M16 10h.01" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
                <span className="mt-2.5 flex items-center gap-1 text-[14px] font-medium sm:text-[15px]">
                  Bulk orders
                  <span className="text-muted transition-transform group-hover:translate-x-0.5">→</span>
                </span>
              </Link>
            </li>
          </ul>
        </section>

        {/* best sellers */}
        <section className="mt-16 sm:mt-24" aria-labelledby="best">
          <FadeUp>
            <div id="best">
              <Heading title="Best sellers" sub="What people are ordering right now." href="/store/shop" cta="Shop all" />
            </div>
          </FadeUp>
          <div className="mt-6 grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 lg:grid-cols-3">
            {best.map((p, i) => (
              <FadeUp key={p.code} delay={(i % 3) * 0.05}>
                <ProductTile p={p} qty={basket[p.code] ?? 0} onOpen={() => sheet.open(p.code)} onAdd={() => add(p)} />
              </FadeUp>
            ))}
          </div>
          <div className="mt-10 flex justify-center">
            <Link href="/store/shop" className="inline-flex h-12 items-center rounded-full border border-ink px-7 text-[15px] font-medium transition-colors hover:bg-ink hover:text-white">
              View all products
            </Link>
          </div>
        </section>

        {/* bundles */}
        <section className="mt-16 sm:mt-24" aria-labelledby="bundles">
          <FadeUp>
            <div id="bundles">
              <Heading title="Made to go together" sub="Ready-made kits, added to your basket in one tap." />
            </div>
          </FadeUp>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {bundles.map((b, i) => (
              <FadeUp key={b.name} delay={i * 0.06} className="h-full">
                <Bundle b={b} onAdd={() => addBundle(b)} added={added.includes(b.name)} onPick={sheet.open} />
              </FadeUp>
            ))}
          </div>
        </section>

        {/* teams */}
        <FadeUp className="mt-16 sm:mt-24">
          <div className="relative grid items-center overflow-hidden rounded-2xl bg-ink text-white lg:grid-cols-12">
            <div aria-hidden className="absolute -right-24 -top-24 h-[420px] w-[420px] rounded-full bg-[radial-gradient(closest-side,rgba(47,91,255,.5),transparent)]" />
            <div className="relative p-7 sm:p-10 lg:col-span-7 lg:p-14">
              <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-white/60">For teams, schools and offices</p>
              <h2 className="mt-3 text-[clamp(1.8rem,4vw,2.9rem)] font-semibold leading-[1.05] tracking-[-0.035em]">Kitting out a team? We&apos;ll quote the lot.</h2>
              <p className="mt-4 max-w-[460px] text-[16px] leading-relaxed text-white/70">
                Chargers for every desk, headsets for the call centre, cases for the field team. Tell us what you need and we&apos;ll send pricing for your quantities, with proper invoices.
              </p>
              <div className="mt-7">
                <Button href="/business" size="lg" arrow>
                  Request a bulk quote
                </Button>
              </div>
            </div>
            <div className="relative hidden p-10 lg:col-span-5 lg:block">
              <QuoteDoc className="mx-auto max-w-[360px]" />
            </div>
          </div>
        </FadeUp>

        {/* FAQ */}
        <section className="mt-16 grid gap-8 pb-4 sm:mt-24 lg:grid-cols-12" aria-labelledby="faq">
          <FadeUp className="lg:col-span-4">
            <h2 id="faq" className="text-[26px] font-semibold leading-tight tracking-[-0.03em] sm:text-[34px]">
              Questions
            </h2>
            <p className="mt-2 max-w-[320px] text-[15px] text-muted">
              Everything people ask before they order. Still stuck?{" "}
              <button type="button" onClick={openGuide} className="font-medium text-ink underline underline-offset-2">
                Ask Buddy
              </button>
              .
            </p>
          </FadeUp>
          <FadeUp className="lg:col-span-8">
            <Faq />
          </FadeUp>
        </section>

        <ProductSheet
          p={sheet.product}
          onClose={sheet.close}
          onPick={sheet.open}
          qty={sheet.product ? (basket[sheet.product.code] ?? 0) : 0}
          setQty={(n) => sheet.product && setQty(sheet.product.code, n)}
          basketHref={count ? "/store/checkout" : undefined}
        />
      </section>

      {ready && <Toast text={toast} onDone={clearToast} />}
    </>
  );
}
