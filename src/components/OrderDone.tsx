"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { useBasket } from "@/lib/basket";
import { delivery } from "@/lib/order";
import { formatRand } from "@/lib/products";
import Parcel3D from "./Parcel3D";

type Last = { id?: string; first?: string; items?: number; total?: number; method?: "delivery" | "collect"; city?: string };

/** Back from PayFast after paying: a 3D parcel packs itself, the basket is emptied, and the shopper sees what happens next. */
export default function OrderDone() {
  const reduce = useReducedMotion();
  const { clear, ready } = useBasket();
  const [order, setOrder] = useState<Last>({});
  const [copied, setCopied] = useState(false);
  const [replay, setReplay] = useState(0);

  useEffect(() => {
    const t = setTimeout(() => {
      const fromUrl = new URLSearchParams(window.location.search).get("order") ?? "";
      let saved: Last = {};
      try {
        saved = JSON.parse(sessionStorage.getItem("t2b-last-order") || "{}") as Last;
      } catch {}
      // only trust the saved note if it's for this order
      const mine = !fromUrl || saved.id === fromUrl ? saved : {};
      setOrder({ ...mine, id: fromUrl || mine.id });
    }, 0);
    return () => clearTimeout(t);
  }, []);
  useEffect(() => {
    if (ready) clear();
    // clear once, after the saved basket has loaded
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  const collect = order.method === "collect";
  const steps = [
    { t: "Paid", d: "PayFast has emailed your receipt." },
    { t: "Packing", d: "Every item is checked before it leaves us." },
    collect ? { t: "Ready to collect", d: delivery.collectNote } : { t: "On its way", d: `Delivery takes ${delivery.eta}. We'll email and SMS you.` },
  ];

  const copy = async () => {
    if (!order.id) return;
    try {
      await navigator.clipboard.writeText(order.id);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {}
  };

  const rise = (i: number) =>
    reduce ? {} : { initial: { opacity: 0, y: 18 }, animate: { opacity: 1, y: 0 }, transition: { delay: 0.25 + i * 0.09, duration: 0.55, ease: [0.2, 0.7, 0.2, 1] as const } };

  return (
    <section className="relative overflow-hidden">
      {/* soft backdrop */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[620px] bg-[radial-gradient(70%_60%_at_30%_30%,rgba(47,91,255,.08),transparent_70%)]" />

      <div className="relative mx-auto grid max-w-[1180px] items-center gap-4 px-5 pb-24 pt-28 md:pt-36 lg:grid-cols-[1.05fr_1fr] lg:gap-10 lg:pb-32">
        {/* the parcel */}
        <div className="relative">
          <Parcel3D key={replay} to={order.first} id={order.id} />
          {!reduce && (
            <button
              type="button"
              onClick={() => setReplay((n) => n + 1)}
              className="absolute right-2 top-2 inline-flex h-9 items-center gap-1.5 rounded-full bg-white/80 px-3 text-[12px] font-medium text-muted shadow-sm ring-1 ring-black/5 dark:bg-white/10 dark:ring-white/10 backdrop-blur transition-colors hover:text-ink"
            >
              <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" aria-hidden>
                <path d="M4 12a8 8 0 1 0 2.3-5.6M4 4v4h4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              Pack it again
            </button>
          )}
        </div>

        {/* the words */}
        <div className="text-center lg:text-left">
          <motion.p {...rise(0)} className="inline-flex items-center gap-2 rounded-full bg-[#10b981]/10 px-3 py-1.5 text-[13px] font-semibold text-[#0a8a60]">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#10b981] opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#10b981]" />
            </span>
            Payment received
          </motion.p>

          <motion.h1 {...rise(1)} className="mt-5 text-[clamp(2.6rem,7vw,4.5rem)] font-semibold leading-[0.95] tracking-[-0.05em]">
            Thank you{order.first ? `, ${order.first}` : ""}!
            <span className="block text-muted">It&apos;s being packed.</span>
          </motion.h1>

          <motion.p {...rise(2)} className="mx-auto mt-5 max-w-[440px] text-[17px] leading-relaxed text-muted lg:mx-0">
            Your order is in.{" "}
            {collect ? "We'll let you know the moment it's ready to collect." : order.city ? `Next stop: ${order.city}.` : "We'll keep you posted until it's at your door."}
          </motion.p>

          {/* order ticket */}
          <motion.div {...rise(3)} className="mx-auto mt-7 flex max-w-[440px] items-stretch overflow-hidden rounded-2xl bg-white text-left shadow-[0_20px_40px_-28px_rgba(20,24,60,.45)] ring-1 ring-black/[0.06] lg:mx-0">
            <div className="flex-1 p-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">Order number</p>
              <p className="mt-1 font-mono text-[18px] font-semibold tracking-[0.04em]">{order.id || "On its way to your inbox"}</p>
              {order.total ? (
                <p className="mt-1 text-[13px] text-muted">
                  {order.items} {order.items === 1 ? "item" : "items"} · {formatRand(order.total)} · {collect ? "Collect" : "Delivery"}
                </p>
              ) : null}
            </div>
            {order.id && (
              <button
                type="button"
                onClick={copy}
                className="relative grid w-[84px] shrink-0 place-items-center border-l border-dashed border-black/10 text-[12px] font-semibold text-blue transition-colors hover:bg-blue/5"
              >
                {/* ticket notches */}
                <span aria-hidden className="absolute -left-[7px] -top-[7px] h-3.5 w-3.5 rounded-full bg-bg" />
                <span aria-hidden className="absolute -bottom-[7px] -left-[7px] h-3.5 w-3.5 rounded-full bg-bg" />
                {copied ? "Copied ✓" : "Copy"}
              </button>
            )}
          </motion.div>

          {/* progress */}
          <motion.ol {...rise(4)} className="relative mx-auto mt-8 grid max-w-[440px] grid-cols-3 gap-2 text-left lg:mx-0">
            <span aria-hidden className="absolute left-[14px] right-[calc(33%-14px)] top-[13px] h-[3px] rounded-full bg-black/[0.07]" />
            <motion.span
              aria-hidden
              className="absolute left-[14px] top-[13px] h-[3px] rounded-full bg-[linear-gradient(90deg,#10b981,#2f5bff)]"
              initial={{ width: 0 }}
              animate={{ width: "calc(33.3% + 4px)" }}
              transition={{ delay: reduce ? 0 : 1.1, duration: reduce ? 0 : 1, ease: "easeInOut" }}
            />
            {steps.map((s, i) => (
              <li key={s.t} className="relative">
                <span
                  className={`relative grid h-[29px] w-[29px] place-items-center rounded-full text-[12px] font-semibold ${
                    i === 0 ? "bg-[#10b981] text-white" : i === 1 ? "bg-blue text-white" : "bg-white text-ink/40 ring-1 ring-black/10"
                  }`}
                >
                  {i === 1 && !reduce && <span aria-hidden className="absolute inset-0 animate-ping rounded-full bg-blue/40" />}
                  {i === 0 ? "✓" : i === 1 ? (
                    <svg viewBox="0 0 24 24" className="relative h-3.5 w-3.5" fill="none" aria-hidden>
                      <path d="M3 8.5 12 4l9 4.5v7L12 20l-9-4.5v-7ZM3 8.5 12 13l9-4.5M12 13v7" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
                    </svg>
                  ) : (
                    3
                  )}
                </span>
                <span className={`mt-2.5 block text-[14px] font-semibold ${i === 2 ? "text-ink/50" : ""}`}>{s.t}</span>
                <span className="mt-0.5 block text-[12px] leading-snug text-muted">{s.d}</span>
              </li>
            ))}
          </motion.ol>

          <motion.div {...rise(5)} className="mt-9 flex flex-wrap justify-center gap-3 lg:justify-start">
            <Link href="/store/shop" className="inline-flex h-12 items-center rounded-full bg-ink px-6 font-medium text-white transition-colors hover:bg-blue">
              Keep shopping
            </Link>
            <Link href="/" className="inline-flex h-12 items-center rounded-full bg-surface px-6 font-medium transition-colors hover:bg-line">
              Home
            </Link>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
