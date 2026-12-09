"use client";

import { lineTotal } from "@/lib/money";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import BuddyPass, { isBackField, type PassField } from "./BuddyPass";
import { PowerBank } from "./ProductCard";
import { useBasket } from "@/lib/basket";
import { delivery, isEmail, priceOrder, provinces, saMobile, type Method } from "@/lib/order";
import { formatRand, type Product } from "@/lib/products";

/**
 * Checkout: your details, delivery or collection, then off to PayFast to pay.
 * Phones: the order summary folds up at the top and the pay button stays at the bottom.
 */

const input =
  "w-full rounded-2xl bg-white px-4 py-3.5 text-[15px] outline-none ring-1 ring-black/[0.07] transition-shadow placeholder:text-ink/35 focus:ring-2 focus:ring-blue/50";

type Form = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  street: string;
  suburb: string;
  city: string;
  postalCode: string;
  province: string;
  notes: string;
};
const empty: Form = { firstName: "", lastName: "", email: "", phone: "", street: "", suburb: "", city: "", postalCode: "", province: "", notes: "" };

function Thumb({ p, small = false }: { p: Product; small?: boolean }) {
  return (
    <span className={`relative grid shrink-0 place-items-center overflow-hidden rounded-2xl bg-[#fff] ${small ? "h-10 w-10" : "h-14 w-14"}`}>
      {p.image ? <Image src={p.image} alt="" fill sizes="56px" className="object-contain p-1.5" /> : <PowerBank className="!h-[70%] !w-[40%]" />}
    </span>
  );
}

function Step({ n, title, hint, children }: { n: number; title: string; hint?: string; children: React.ReactNode }) {
  return (
    <fieldset className="panel min-w-0 p-5 md:p-7">
      <legend className="sr-only">{title}</legend>
      <div className="flex items-center gap-3">
        <span className="grid h-8 w-8 place-items-center rounded-full bg-ink text-[13px] font-semibold text-white">{n}</span>
        <span>
          <h2 className="text-xl font-semibold leading-tight tracking-[-0.02em]">{title}</h2>
          {hint && <span className="block text-[13px] text-muted">{hint}</span>}
        </span>
      </div>
      <div className="mt-5">{children}</div>
    </fieldset>
  );
}

/** The ways to pay, as their real logos sliding past. The choice itself is made on PayFast's page. */
const methods: { name: string; src: string; w: number; h: number; tall?: boolean }[] = [
  { name: "Mastercard, Visa, American Express, Diners Club", src: "/pay/cards.png", w: 401, h: 85 },
  { name: "Apple Pay", src: "/pay/apple-pay.svg", w: 166, h: 106, tall: true },
  { name: "Google Pay", src: "/pay/google-pay.svg", w: 220, h: 105, tall: true },
  { name: "Capitec Pay", src: "/pay/capitec-pay.svg", w: 70, h: 25 },
  { name: "Samsung Pay", src: "/pay/samsung-pay.png", w: 1569, h: 294 },
  { name: "SnapScan", src: "/pay/snapscan.png", w: 242, h: 50 },
  { name: "Zapper", src: "/pay/zapper.png", w: 526, h: 156 },
];

/** Every way to pay, sliding past at the top of checkout. */
function PayLogos() {
  return (
    <div className="mt-4 flex items-center gap-4 border-y border-line py-3 dark:rounded-2xl dark:border-0 dark:bg-[#f4f4f6] dark:px-4">
      <span className="shrink-0 text-[12px] font-semibold uppercase tracking-[0.12em] text-muted dark:text-[#6e6e73]">We accept</span>
      <div className="marquee-mask min-w-0 flex-1 overflow-hidden" aria-label={`Ways to pay: ${methods.map((m) => m.name).join("; ")}`} role="img">
        <div className="marquee-row animate-marquee flex w-max items-center" style={{ animationDuration: "26s" }}>
          {[0, 1].map((copy) => (
            <div key={copy} className="flex items-center gap-7 pr-7" aria-hidden>
              {methods.map((m) => (
                <Image key={m.src} src={m.src} alt="" width={m.w} height={m.h} unoptimized className={`w-auto shrink-0 mix-blend-multiply ${m.tall ? "h-7" : "h-5"}`} />
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function PaymentMethods() {
  return (
    <div className="min-w-0">
      <div className="flex items-center justify-between gap-3">
        <span className="flex items-center gap-2 text-[13px] font-medium text-ink/70">
          <svg viewBox="0 0 24 24" className="h-4 w-4 text-[#047857]" fill="none" aria-hidden>
            <path d="M6 11V8a6 6 0 1 1 12 0v3M5 11h14v10H5z" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Secured by
        </span>
        <Image src="/pay/payfast.svg" alt="Payfast" width={112} height={40} unoptimized className="h-7 w-auto" />
      </div>

      <p className="mt-3 text-[13px] leading-relaxed text-muted">
        You&apos;ll choose how to pay after you tap <strong className="font-semibold text-ink">Pay</strong>. We never see your card details.
      </p>
    </div>
  );
}

function Label({ text, children, wide = false }: { text: string; children: React.ReactNode; wide?: boolean }) {
  return (
    <label className={`block ${wide ? "col-span-2 sm:col-span-1" : ""}`}>
      <span className="mb-1.5 block text-[13px] font-medium text-ink/70">{text}</span>
      {children}
    </label>
  );
}

function PayButton({ paying, total, className = "" }: { paying: boolean; total: number; className?: string }) {
  return (
    <button
      type="submit"
      form="checkout"
      disabled={paying}
      className={`flex h-14 w-full items-center justify-center gap-2.5 rounded-full bg-blue text-[16px] font-semibold text-white transition-colors hover:bg-ink disabled:opacity-70 ${className}`}
    >
      {paying ? (
        <motion.span className="h-4 w-4 rounded-full border-2 border-white/40 border-t-white" animate={{ rotate: 360 }} transition={{ duration: 0.7, repeat: Infinity, ease: "linear" }} />
      ) : (
        <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" aria-hidden>
          <path d="M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
        </svg>
      )}
      {paying ? "Opening secure payment…" : `Pay ${formatRand(total)}`}
    </button>
  );
}

export default function Checkout() {
  const { basket, setQty, count, ready } = useBasket();
  const [f, setF] = useState<Form>(empty);
  const [method, setMethod] = useState<Method>("delivery");
  const [error, setError] = useState<string | null>(null);
  const [paying, setPaying] = useState(false);
  const [cancelled, setCancelled] = useState(false);
  const [summaryOpen, setSummaryOpen] = useState(false);
  const [focus, setFocus] = useState<PassField>(null);
  const [flipped, setFlipped] = useState(false);
  // each field lights up its spot on the Buddy Pass, and the card turns over for the address
  const on = (k: NonNullable<PassField>) => ({
    onFocus: () => {
      setFocus(k);
      setFlipped(isBackField(k));
    },
    onBlur: () => setFocus(null),
  });
  const choose = (m: Method) => {
    setMethod(m);
    setFlipped(true);
  };

  useEffect(() => {
    const t = setTimeout(() => setCancelled(new URLSearchParams(window.location.search).has("cancelled")), 0);
    return () => clearTimeout(t);
  }, []);

  const order = priceOrder(basket, method);
  const set = (k: keyof Form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setF((s) => ({ ...s, [k]: e.target.value }));
  const toFree = delivery.freeFrom - order.subtotal;

  const check = () => {
    if (!f.firstName.trim() || !f.lastName.trim()) return "Please add your first and last name.";
    if (!isEmail(f.email)) return "Please check your email address.";
    if (!saMobile(f.phone)) return "Please add a South African cellphone number, e.g. 082 123 4567.";
    if (method === "delivery") {
      if (!f.street.trim() || !f.city.trim()) return "Please add your street address and city.";
      if (!/^\d{4}$/.test(f.postalCode.trim())) return "Please add your 4-digit postal code.";
      if (!f.province) return "Please choose your province.";
    }
    return null;
  };

  const pay = async (e: React.FormEvent) => {
    e.preventDefault();
    const problem = check();
    setError(problem);
    if (problem) return;
    setPaying(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          basket,
          method,
          customer: { firstName: f.firstName, lastName: f.lastName, email: f.email, phone: f.phone },
          address: method === "delivery" ? { street: f.street, suburb: f.suburb, city: f.city, postalCode: f.postalCode, province: f.province } : undefined,
          notes: f.notes,
        }),
      });
      const data = (await res.json()) as { error?: string; id?: string; action?: string; fields?: [string, string][] };
      if (!res.ok || !data.action || !data.fields) throw new Error(data.error || "We couldn't start your payment. Please try again.");
      // a small note for the thank-you page (name only: no contact or address details are kept)
      try {
        sessionStorage.setItem("t2b-last-order", JSON.stringify({ id: data.id, first: f.firstName.trim(), items: count, total: order.total, method, city: method === "delivery" ? f.city.trim() : "" }));
      } catch {}
      // hand over to PayFast's secure payment page
      const form = document.createElement("form");
      form.method = "POST";
      form.action = data.action;
      for (const [name, value] of data.fields) {
        const el = document.createElement("input");
        el.type = "hidden";
        el.name = name;
        el.value = value;
        form.appendChild(el);
      }
      document.body.appendChild(form);
      form.submit();
    } catch (err) {
      setError(err instanceof Error ? err.message : "We couldn't start your payment. Please try again.");
      setPaying(false);
    }
  };

  const Summary = (
    <div className="space-y-3">
      <ul className="space-y-2">
        {order.lines.map(({ p, n }) => (
          <li key={p.code} className="flex items-center gap-3 rounded-[20px] bg-white/70 p-2 pr-3 dark:bg-white/[0.06]">
            <Thumb p={p} />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[14px] font-semibold">{p.name}</span>
              <span className="mt-1 flex items-center gap-1 text-[13px]">
                <button type="button" aria-label={`One less ${p.name}`} onClick={() => setQty(p.code, n - 1)} className="grid h-7 w-7 place-items-center rounded-full bg-surface hover:bg-line">
                  −
                </button>
                <span className="w-6 text-center tabular-nums">{n}</span>
                <button type="button" aria-label={`One more ${p.name}`} onClick={() => setQty(p.code, n + 1)} className="grid h-7 w-7 place-items-center rounded-full bg-surface hover:bg-line">
                  +
                </button>
              </span>
            </span>
            <span className="text-[14px] font-semibold tabular-nums">{formatRand(lineTotal(p.price, n))}</span>
          </li>
        ))}
      </ul>
      <dl className="space-y-2 border-t border-line pt-4 text-[15px]">
        <div className="flex justify-between">
          <dt className="text-muted">Subtotal</dt>
          <dd className="tabular-nums">{formatRand(order.subtotal)}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-muted">{method === "collect" ? "Collection" : "Delivery"}</dt>
          <dd className="tabular-nums">{order.shipping ? formatRand(order.shipping) : "Free"}</dd>
        </div>
        {method === "delivery" && toFree > 0 && (
          <p className="rounded-xl bg-[#eef2ff] px-3 py-2 text-[13px] text-blue">Add {formatRand(toFree)} more for free delivery.</p>
        )}
        <div className="flex justify-between border-t border-line pt-3 text-lg font-semibold">
          <dt>Total</dt>
          <dd className="tabular-nums">{formatRand(order.total)}</dd>
        </div>
      </dl>
    </div>
  );

  return (
    <section className="mx-auto max-w-[1180px] px-5 pb-36 pt-24 md:px-8 md:pt-28 lg:pb-24">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-[26px] font-semibold leading-none tracking-[-0.035em] sm:text-[32px]">Checkout</h1>
        <span className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#047857]">
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" aria-hidden>
            <path d="M6 11V8a6 6 0 1 1 12 0v3M5 11h14v10H5z" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Secure checkout
        </span>
      </div>
      <PayLogos />

      {cancelled && ready && count > 0 && (
        <p className="mt-6 rounded-2xl bg-[#fff3dc] px-4 py-3 text-[14px] text-[#92400e]">Payment cancelled. Nothing was charged, and your basket is still here.</p>
      )}

      {!ready ? (
        <div className="mt-10 h-64 animate-pulse rounded-[28px] bg-surface" />
      ) : count === 0 ? (
        <div className="panel mt-10 px-6 py-16 text-center">
          <p className="text-xl font-semibold tracking-tight">Your basket is empty.</p>
          <p className="mt-2 text-muted">Add a few things and come back here to pay.</p>
          <Link href="/store/shop" className="mt-6 inline-flex h-12 items-center rounded-full bg-ink px-6 font-medium text-white transition-colors hover:bg-blue">
            Go to the shop
          </Link>
        </div>
      ) : (
        <div className="mt-5 grid grid-cols-[minmax(0,1fr)] items-start gap-4 lg:mt-6 lg:grid-cols-[1fr_400px] lg:gap-x-6">
          {/* the Buddy Pass, filling in as you type */}
          <div className="relative overflow-hidden rounded-[28px] bg-[radial-gradient(120%_120%_at_50%_0%,#eef2ff,#f5f5f7_60%)] dark:bg-[radial-gradient(120%_120%_at_50%_0%,#1a2140,#1c1c1e_60%)] px-4 pb-4 pt-6 sm:px-8 sm:pt-8 lg:col-start-1">
            <BuddyPass
              name={[f.firstName, f.lastName].filter((x) => x.trim()).join(" ")}
              email={f.email}
              phone={f.phone}
              street={f.street}
              area={[f.suburb, f.city].filter((x) => x.trim()).join(", ")}
              code={[f.postalCode, f.province].filter((x) => x.trim()).join(" · ")}
              notes={f.notes}
              collect={method === "collect"}
              total={order.total}
              items={count}
              focus={focus}
              flipped={flipped}
              onFlip={() => setFlipped((v) => !v)}
            />
          </div>

          {/* Order summary: folded at the top on phones, pinned on the right on desktop */}
          <aside className="panel overflow-hidden lg:sticky lg:top-28 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:p-6">
            <button type="button" onClick={() => setSummaryOpen((o) => !o)} aria-expanded={summaryOpen} className="flex w-full items-center justify-between p-5 text-left lg:hidden">
              <span className="flex items-center gap-3">
                <span className="flex -space-x-3">
                  {order.lines.slice(0, 3).map(({ p }) => (
                    <span key={p.code} className="rounded-2xl ring-2 ring-surface">
                      <Thumb p={p} small />
                    </span>
                  ))}
                </span>
                <span className="font-medium leading-tight">
                  {summaryOpen ? "Hide" : "Your"} order
                  <span className="block text-[13px] font-normal text-muted">
                    {count} {count === 1 ? "item" : "items"}
                  </span>
                </span>
              </span>
              <span className="flex items-center gap-2 font-semibold tabular-nums">
                {formatRand(order.total)}
                <span aria-hidden className={`text-ink/40 transition-transform ${summaryOpen ? "rotate-180" : ""}`}>
                  ▾
                </span>
              </span>
            </button>
            <AnimatePresence initial={false}>
              {summaryOpen && (
                <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} transition={{ duration: 0.3, ease: [0.65, 0, 0.35, 1] }} className="overflow-hidden lg:hidden">
                  <div className="px-5 pb-5">{Summary}</div>
                </motion.div>
              )}
            </AnimatePresence>
            <div className="hidden lg:block">
              <h2 className="mb-4 text-xl font-semibold tracking-[-0.02em]">Your order</h2>
              {Summary}
              <PayButton paying={paying} total={order.total} className="mt-5" />
              <p className="mt-3 text-center text-[12px] text-muted">You&apos;ll finish paying on PayFast&apos;s secure page.</p>
            </div>
          </aside>

          <form id="checkout" onSubmit={pay} noValidate className="min-w-0 space-y-4 lg:col-start-1">
            <Step n={1} title="Your details" hint="For your receipt and delivery updates">
              <div className="grid grid-cols-2 gap-3">
                <Label text="First name">
                  <input className={input} value={f.firstName} onChange={set("firstName")} {...on("firstName")} autoComplete="given-name" required />
                </Label>
                <Label text="Last name">
                  <input className={input} value={f.lastName} onChange={set("lastName")} {...on("lastName")} autoComplete="family-name" required />
                </Label>
                <Label text="Email (for your receipt)" wide>
                  <input className={input} type="email" inputMode="email" value={f.email} onChange={set("email")} {...on("email")} autoComplete="email" required />
                </Label>
                <Label text="Cellphone" wide>
                  <input className={input} type="tel" inputMode="tel" placeholder="082 123 4567" value={f.phone} onChange={set("phone")} {...on("phone")} autoComplete="tel" required />
                </Label>
              </div>
            </Step>

            <Step n={2} title="Delivery" hint="To your door, or collect it yourself">
              <div className="grid grid-cols-2 gap-2.5" role="radiogroup" aria-label="Delivery or collection">
                {(
                  [
                    { id: "delivery", title: "Deliver to me", sub: order.subtotal >= delivery.freeFrom ? `Free · ${delivery.eta}` : `${formatRand(delivery.fee)} · ${delivery.eta}` },
                    { id: "collect", title: "I'll collect", sub: "Free · we'll tell you when it's ready" },
                  ] as const
                ).map((o) => (
                  <button
                    key={o.id}
                    type="button"
                    role="radio"
                    aria-checked={method === o.id}
                    onClick={() => choose(o.id)}
                    className={`relative rounded-2xl p-4 text-left transition-all ${method === o.id ? "bg-white ring-2 ring-blue" : "bg-white/60 ring-1 ring-black/[0.07] hover:bg-white dark:bg-white/[0.04] dark:ring-white/10"}`}
                  >
                    <span className={`absolute right-3 top-3 grid h-5 w-5 place-items-center rounded-full ${method === o.id ? "bg-blue" : "ring-1 ring-black/15"}`}>
                      {method === o.id && <span className="h-2 w-2 rounded-full bg-white" />}
                    </span>
                    <span className="block pr-6 font-semibold">{o.title}</span>
                    <span className="mt-1 block text-[13px] leading-snug text-muted">{o.sub}</span>
                  </button>
                ))}
              </div>

              <AnimatePresence initial={false} mode="wait">
                {method === "delivery" ? (
                  <motion.div key="addr" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                    <div className="grid gap-3 pt-4 sm:grid-cols-2">
                      <Label text="Street address" wide>
                        <input className={input} placeholder="Unit, building, street" value={f.street} onChange={set("street")} {...on("street")} autoComplete="street-address" />
                      </Label>
                      <Label text="Suburb (optional)">
                        <input className={input} value={f.suburb} onChange={set("suburb")} {...on("suburb")} autoComplete="address-level3" />
                      </Label>
                      <Label text="City or town">
                        <input className={input} value={f.city} onChange={set("city")} {...on("city")} autoComplete="address-level2" />
                      </Label>
                      <Label text="Postal code">
                        <input className={input} inputMode="numeric" maxLength={4} value={f.postalCode} onChange={set("postalCode")} {...on("postalCode")} autoComplete="postal-code" />
                      </Label>
                      <Label text="Province">
                        <select className={`${input} cursor-pointer`} value={f.province} onChange={set("province")} {...on("province")} autoComplete="address-level1">
                          <option value="">Choose…</option>
                          {provinces.map((p) => (
                            <option key={p}>{p}</option>
                          ))}
                        </select>
                      </Label>
                    </div>
                  </motion.div>
                ) : (
                  <motion.p key="collect" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mt-4 rounded-2xl bg-white/70 px-4 py-3 text-[14px] text-ink/75 dark:bg-white/[0.06]">
                    {delivery.collectNote}
                  </motion.p>
                )}
              </AnimatePresence>
              <Label text="Notes (optional)">
                <textarea className={`${input} mt-0 resize-none`} rows={2} placeholder="Gate code, best time, anything we should know" value={f.notes} onChange={set("notes")} {...on("notes")} />
              </Label>
            </Step>

            <Step n={3} title="Payment" hint="Secure, on PayFast">
              <PaymentMethods />
            </Step>

            <AnimatePresence>
              {error && (
                <motion.p initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} role="alert" className="rounded-2xl bg-[#fdecec] px-4 py-3 text-[14px] font-medium text-[#b42318]">
                  {error}
                </motion.p>
              )}
            </AnimatePresence>
          </form>

          {/* phones: the pay button stays in reach (portalled: page transitions would pin it to the page) */}
          {createPortal(
            <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/90 px-4 dark:bg-[#0b0b0d]/90 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur lg:hidden">
              <PayButton paying={paying} total={order.total} />
            </div>,
            document.body,
          )}
        </div>
      )}
    </section>
  );
}
