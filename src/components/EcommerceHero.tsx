"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion, useScroll, useTransform } from "motion/react";
import Button from "./Button";
import { waLink } from "@/lib/site";

/**
 * The top of the E-commerce page: one full-screen dark banner with the pitch on the left and,
 * on bigger screens, a phone showing a seller's store with orders popping in beside it.
 * The phone is drawn in code so it stays sharp; the products on it are our own photos.
 */

// a sample seller's store, using our own product photos (cutouts in public/store)
const products = [
  { name: "Buddy Buds", price: "R449", image: "/store/t2b-a01.webp", tint: "#eef1f6" },
  { name: "GaN Brick 65W", price: "R399", image: "/store/t2b-c01.webp", tint: "#f4f1ec" },
  { name: "Clear Armour Case", price: "R129", image: "/store/t2b-s02.webp", tint: "#eef4f0" },
  { name: "Laptop Sleeve", price: "R249", image: "/store/t2b-s01.webp", tint: "#f5eef0" },
];

const orders = [
  { who: "Thandi M.", what: "Buddy Buds", amount: 449 },
  { who: "Kyle P.", what: "GaN Brick 65W", amount: 399 },
  { who: "Ayanda N.", what: "Case and sleeve", amount: 378 },
];

/** An iPhone (Pro style), drawn in code: titanium edge, side buttons, Dynamic Island and the home bar. */
function StorePhone() {
  const metal = "bg-[linear-gradient(180deg,#5b5e66,#2a2c31_30%,#45474e_60%,#1e1f23)]";
  return (
    <div className="relative w-[290px] shrink-0">
      {/* side buttons: action button and volume on the left, power on the right */}
      <span aria-hidden className={`absolute -left-[3px] top-[118px] h-[26px] w-[4px] rounded-l-[2px] ${metal}`} />
      <span aria-hidden className={`absolute -left-[3px] top-[166px] h-[50px] w-[4px] rounded-l-[2px] ${metal}`} />
      <span aria-hidden className={`absolute -left-[3px] top-[226px] h-[50px] w-[4px] rounded-l-[2px] ${metal}`} />
      <span aria-hidden className={`absolute -right-[3px] top-[182px] h-[78px] w-[4px] rounded-r-[2px] ${metal}`} />

      {/* titanium frame */}
      <div className="rounded-[58px] bg-[linear-gradient(145deg,#6b6e76,#2b2d32_28%,#55585f_55%,#1b1c20_80%,#4a4c53)] p-[3px] shadow-[0_50px_90px_-25px_rgba(0,0,0,.75),0_0_0_1px_rgba(255,255,255,.06)]">
        {/* black glass edge */}
        <div className="rounded-[55px] bg-[#050505] p-[8px] shadow-[inset_0_0_0_1px_rgba(255,255,255,.05)]">
          {/* the screen */}
          <div className="relative flex aspect-[9/19.5] flex-col overflow-hidden rounded-[47px] bg-[#fff] text-[#111]">
            {/* Dynamic Island */}
            <span aria-hidden className="absolute left-1/2 top-[11px] z-10 h-[28px] w-[90px] -translate-x-1/2 rounded-full bg-[#000]" />

            {/* status bar */}
            <div className="grid h-[50px] shrink-0 grid-cols-[1fr_90px_1fr] items-center text-[14px] font-semibold tracking-tight">
              <span className="text-center">9:41</span>
              <span />
              <span className="flex items-center justify-center gap-[5px]" aria-hidden>
                <svg viewBox="0 0 18 12" className="h-[10px] w-[16px]" fill="currentColor">
                  <rect x="0" y="8" width="3" height="4" rx="1" />
                  <rect x="5" y="5.5" width="3" height="6.5" rx="1" />
                  <rect x="10" y="3" width="3" height="9" rx="1" />
                  <rect x="15" y="0" width="3" height="12" rx="1" />
                </svg>
                <svg viewBox="0 0 16 12" className="h-[10px] w-[14px]" fill="currentColor">
                  <path d="M8 2.2c2.4 0 4.6.9 6.2 2.5l1.3-1.3A10.6 10.6 0 0 0 8 .4 10.6 10.6 0 0 0 .5 3.4l1.3 1.3A8.8 8.8 0 0 1 8 2.2Zm0 3.6c1.4 0 2.7.5 3.7 1.4L13 5.9A7.2 7.2 0 0 0 8 4a7.2 7.2 0 0 0-5 1.9l1.3 1.3c1-.9 2.3-1.4 3.7-1.4Zm0 3.5c-.5 0-1 .2-1.3.5L8 11.2l1.3-1.4c-.3-.3-.8-.5-1.3-.5Z" />
                </svg>
                <svg viewBox="0 0 27 13" className="h-[11px] w-[24px]" fill="none">
                  <rect x="0.5" y="0.5" width="23" height="12" rx="3.5" stroke="currentColor" opacity=".4" />
                  <rect x="2" y="2" width="20" height="9" rx="2" fill="currentColor" />
                  <path d="M25 4.5v4c.8-.3 1.3-1.1 1.3-2s-.5-1.7-1.3-2Z" fill="currentColor" opacity=".45" />
                </svg>
              </span>
            </div>

            {/* the seller's store */}
            <div className="flex items-center justify-between px-4 pb-3 pt-2">
              <span className="text-[15px] font-semibold tracking-tight">Sipho&apos;s Gadgets</span>
              <span className="grid h-7 w-7 place-items-center rounded-full bg-[#f2f2f5] text-[11px] font-semibold">2</span>
            </div>
            <div className="mx-4 rounded-2xl bg-[#111] px-4 py-3.5 text-white">
              <p className="text-[10px] uppercase tracking-[0.14em] text-white/60">New in</p>
              <p className="mt-0.5 text-[15px] font-semibold leading-tight">Earbuds, chargers and cases</p>
            </div>
            <div className="grid grid-cols-2 gap-2.5 p-4">
              {products.map((p) => (
                <div key={p.name}>
                  <div className="relative aspect-[1/0.85] overflow-hidden rounded-xl" style={{ background: p.tint }}>
                    <Image src={p.image} alt="" fill sizes="120px" className="object-contain p-2" />
                  </div>
                  <p className="mt-1.5 text-[11px] font-medium">{p.name}</p>
                  <p className="text-[11px] text-[#6b6b73]">{p.price}</p>
                </div>
              ))}
            </div>
            <div className="mx-4 mb-[26px] mt-auto rounded-full bg-[#2f5bff] py-2.5 text-center text-[12px] font-semibold text-white">Checkout</div>

            {/* home bar */}
            <span aria-hidden className="absolute bottom-[8px] left-1/2 h-[5px] w-[118px] -translate-x-1/2 rounded-full bg-[#111]" />
            {/* a faint reflection across the glass */}
            <span aria-hidden className="pointer-events-none absolute inset-0 bg-[linear-gradient(115deg,rgba(255,255,255,.18)_0%,transparent_32%)]" />
          </div>
        </div>
      </div>
    </div>
  );
}

/** "New order, paid": one card that swaps to the next order, like the WhatsApp alerts a seller gets. */
function OrderPop({ i }: { i: number }) {
  const reduce = useReducedMotion();
  const o = orders[i % orders.length];
  return (
    <div className="h-[68px] w-[224px] sm:h-[76px] sm:w-[250px]">
      <AnimatePresence mode="wait">
        <motion.div
          key={i}
          initial={reduce ? false : { opacity: 0, x: -24, scale: 0.94 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          exit={{ opacity: 0, y: -12, scale: 0.96 }}
          transition={{ type: "spring", stiffness: 320, damping: 26 }}
          className="flex items-center gap-3 rounded-2xl bg-white p-3 text-[#111] shadow-[0_20px_40px_-12px_rgba(0,0,0,.55)] sm:p-3.5"
        >
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#34c759] text-white sm:h-10 sm:w-10">
            <svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" aria-hidden>
              <path d="m5 10.5 3.2 3L15 7" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[13px] font-semibold">New order, paid</span>
            <span className="block truncate text-[12px] text-[#6b6b73]">
              {o.who} · {o.what}
            </span>
          </span>
          <span className="text-[14px] font-semibold tabular-nums">R{o.amount}</span>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

/** The day's takings, going up with every order. */
function SalesToday({ total }: { total: number }) {
  const reduce = useReducedMotion();
  return (
    <div className="rounded-2xl bg-[#121633] px-4 py-3 shadow-[0_20px_40px_-12px_rgba(0,0,0,.6),inset_0_0_0_1px_rgba(255,255,255,.12)]">
      <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-white/55">Sales today</p>
      <div className="h-[30px] overflow-hidden">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.p
            key={total}
            initial={reduce ? false : { y: 30 }}
            animate={{ y: 0 }}
            exit={{ y: -30 }}
            transition={{ type: "spring", stiffness: 300, damping: 28 }}
            className="text-[24px] font-semibold leading-[30px] tracking-tight tabular-nums"
          >
            R{total.toLocaleString("en-ZA").replace(/,/g, " ")}
          </motion.p>
        </AnimatePresence>
      </div>
    </div>
  );
}

export default function EcommerceHero() {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  // the phone starts tipped back and stands up as you scroll
  const tilt = useTransform(scrollYProgress, [0, 0.4], [reduce ? 0 : 18, 0]);
  const lift = useTransform(scrollYProgress, [0, 0.4], [0, reduce ? 0 : -40]);

  // a new paid order every few seconds, and the day's total goes up with it
  const [i, setI] = useState(0);
  const [total, setTotal] = useState(1820);
  const count = useRef(0);
  const onScreen = useInView(ref, { margin: "0px 0px -20% 0px" });
  useEffect(() => {
    if (reduce || !onScreen) return;
    const t = setInterval(() => {
      if (document.hidden) return;
      const n = (count.current += 1);
      const amount = orders[n % orders.length].amount;
      setI(n);
      setTotal((x) => x + amount);
    }, 2800);
    return () => clearInterval(t);
  }, [reduce, onScreen]);

  const rise = (k: number) =>
    reduce ? {} : { initial: { opacity: 0, y: 22 }, animate: { opacity: 1, y: 0 }, transition: { delay: 0.15 + k * 0.08, duration: 0.8, ease: [0.2, 0.7, 0.2, 1] as const } };

  return (
    <div ref={ref} className="relative isolate overflow-hidden bg-[#0b1033] text-white">
      {/* soft light behind the phone, so the dark doesn't feel flat */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(70%_45%_at_60%_75%,rgba(47,91,255,.55),transparent_70%),radial-gradient(40%_40%_at_0%_110%,rgba(124,77,255,.25),transparent_70%)] lg:bg-[radial-gradient(40%_55%_at_80%_40%,rgba(47,91,255,.45),transparent_70%),radial-gradient(40%_40%_at_0%_110%,rgba(124,77,255,.22),transparent_70%)]"
      />
      <div aria-hidden className="absolute -bottom-[30%] -left-[10%] -z-10 h-[60%] w-[50%] rounded-full bg-[#7c4dff] opacity-20 blur-[120px]" />

      <div className="mx-auto grid w-full max-w-[1280px] items-center gap-8 px-5 pt-28 sm:gap-10 sm:pt-32 md:px-8 lg:min-h-[100svh] lg:max-h-[960px] lg:grid-cols-12 lg:pb-20">
        <div className="lg:col-span-7">
          <motion.h1 {...rise(1)} className="text-[clamp(2.6rem,7vw,5.4rem)] font-semibold leading-[0.95] tracking-[-0.045em]">
            Your own online store.
            <span className="block text-white/55">Free to start.</span>
          </motion.h1>
          <motion.p {...rise(2)} className="mt-4 max-w-[520px] text-[16px] leading-relaxed text-white/80 sm:mt-5 sm:text-[18px]">
            <span className="sm:hidden">A ready-made online shop for your business. Add your products, share the link, and get paid by card or EFT.</span>
            <span className="hidden sm:inline">
              A ready-made online shop for your business, set up by us. Add your products and prices, share your shop&apos;s link on WhatsApp and Instagram,
              and customers pay by card or EFT. You run it all from your phone. Start free, and pay only when you make a sale.
            </span>
          </motion.p>
          <motion.div {...rise(3)} className="mt-6 flex flex-wrap gap-3 sm:mt-8">
            <Button href={waLink("Hi Tech2Buddy! I'd like an online store. Please add me to the list.")} external size="lg" arrow className="max-sm:h-12 max-sm:px-6 max-sm:text-[15px]">
              Get on the list
            </Button>
            <Button href="#plans" variant="light" size="lg" className="max-sm:h-12 max-sm:px-6 max-sm:text-[15px]">
              See the plans
            </Button>
          </motion.div>
          <motion.p {...rise(4)} className="mt-8 hidden text-[14px] text-white/60 sm:block">
            Priced in rand. No contracts. Opening soon to a first group of sellers.
          </motion.p>
        </div>

        {/* the phone: on small screens it rises out of the bottom edge, tipped back, and stands up as you scroll */}
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 120 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35, duration: 1.1, ease: [0.2, 0.7, 0.2, 1] }}
          className="relative mx-auto h-[430px] w-[290px] sm:h-[560px] lg:col-span-5 lg:h-auto"
        >
          <motion.div style={{ rotateX: tilt, y: lift, transformPerspective: 1100, transformOrigin: "50% 0%" }} className="will-change-transform origin-top max-sm:scale-[0.92]">
            <StorePhone />
          </motion.div>
          <div className="absolute -right-3 top-[34px] z-10 sm:-right-[70px] sm:top-[96px]">
            <SalesToday total={total} />
          </div>
          <div className="absolute -left-4 top-[190px] z-10 sm:-left-[150px] sm:top-[380px]">
            <OrderPop i={i} />
          </div>
        </motion.div>
      </div>
    </div>
  );
}
