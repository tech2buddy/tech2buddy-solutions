"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";

/**
 * The three promises, each acted out instead of stated:
 * a quote that locks, a reply deadline counting from right now, and ownership handed over item by item.
 */

const ease = [0.65, 0, 0.35, 1] as const;

function useTick(ms: number, on: boolean) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!on) return;
    const id = setInterval(() => setN((v) => v + 1), ms);
    return () => clearInterval(id);
  }, [ms, on]);
  return n;
}

/* 1. Fixed price: the quote's padlock snaps shut, the price stays put */
function Locked({ live }: { live: boolean }) {
  const n = useTick(3600, live);
  const shut = !live || n % 2 === 0;
  return (
    <div className="flex items-center gap-2.5">
      <svg viewBox="0 0 24 28" className="h-7 w-6" fill="none" aria-hidden>
        <motion.path
          d="M7 12V8a5 5 0 0 1 10 0v4"
          stroke="#1d1d1f"
          strokeWidth="2.4"
          strokeLinecap="round"
          animate={{ y: shut ? 0 : -3.5 }}
          transition={{ type: "spring", stiffness: 520, damping: 14 }}
        />
        <motion.rect x="3" y="12" width="18" height="14" rx="4" animate={{ fill: shut ? "#2f5bff" : "#c7c7cc" }} transition={{ duration: 0.25 }} />
        <circle cx="12" cy="19" r="2" fill="#fff" />
      </svg>
      <span className="whitespace-nowrap font-mono text-[13px] font-medium tabular-nums">
        R3 000
        <motion.span className="ml-1.5 text-[11px] text-muted" animate={{ opacity: shut ? 1 : 0.3 }}>
          {shut ? "locked" : "quoting"}
        </motion.span>
      </span>
    </div>
  );
}

/* 2. 24h reply: a ring that sweeps the day, and the real deadline if you message now */
function Deadline({ live }: { live: boolean }) {
  const [by, setBy] = useState<string | null>(null);
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-ZA", { weekday: "short", hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Africa/Johannesburg" });
    const t = () => setBy(fmt.format(new Date(Date.now() + 24 * 3600 * 1000)).replace(",", ""));
    const first = setTimeout(t, 0);
    const id = setInterval(t, 30000);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, []);
  return (
    <div className="flex items-center gap-2.5">
      <svg viewBox="0 0 28 28" className="h-7 w-7 -rotate-90" aria-hidden>
        <circle cx="14" cy="14" r="11" fill="none" stroke="rgba(0,0,0,.08)" strokeWidth="3" />
        <motion.circle
          cx="14"
          cy="14"
          r="11"
          fill="none"
          stroke="#2f5bff"
          strokeWidth="3"
          strokeLinecap="round"
          initial={{ pathLength: live ? 0 : 1 }}
          animate={{ pathLength: 1 }}
          transition={live ? { duration: 3.2, ease: "linear", repeat: Infinity, repeatDelay: 0.6 } : { duration: 0 }}
        />
      </svg>
      <span className="whitespace-nowrap font-mono text-[13px] font-medium tabular-nums">
        {by ? `by ${by}` : "within a day"}
      </span>
    </div>
  );
}

/* 3. 100% yours: each thing we build changes hands */
const owned = ["code", "designs", "domain", "accounts"];
function Handover({ live }: { live: boolean }) {
  const n = useTick(1700, live);
  const item = owned[n % owned.length];
  return (
    <div className="flex items-center gap-2.5">
      <motion.svg
        viewBox="0 0 28 28"
        className="h-7 w-7"
        fill="none"
        aria-hidden
        key={n}
        initial={live ? { rotate: -70 } : false}
        animate={{ rotate: 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 16 }}
      >
        <circle cx="9" cy="14" r="5.5" stroke="#2f5bff" strokeWidth="2.6" />
        <path d="M14.5 14H25M21 14v4M25 14v3" stroke="#1d1d1f" strokeWidth="2.6" strokeLinecap="round" />
      </motion.svg>
      <span className="relative inline-flex overflow-hidden font-mono text-[13px] font-medium">
        <span className="whitespace-pre">your </span>
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span key={item} initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "-100%" }} transition={{ duration: 0.45, ease }}>
            {item}
          </motion.span>
        </AnimatePresence>
      </span>
    </div>
  );
}

export default function HeroProof() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.5 });
  const reduce = useReducedMotion();
  const live = inView && !reduce;
  const cells = [
    { visual: <Locked live={live} />, title: "Fixed price", body: "We agree on one price before we start. It won't go up." },
    { visual: <Deadline live={live} />, title: "Reply in 24h", body: "Send us a message and we'll reply within a day." },
    { visual: <Handover live={live} />, title: "100% yours", body: "When it's done, the code and accounts belong to you." },
  ];
  return (
    <div ref={ref} className="mt-10 grid max-w-[600px] sm:mt-12 sm:grid-cols-3">
      {cells.map((c, i) => (
        <div key={c.title} className={`relative flex flex-row-reverse items-center justify-between gap-4 py-4 sm:flex-col sm:items-stretch sm:justify-start sm:py-5 sm:px-6 lg:px-4 xl:px-6 ${i ? "" : "sm:pl-0 lg:pl-0"}`}>
          {/* hairline dividers that fade out at both ends, so the strip blends into the page */}
          {i > 0 && (
            <>
              <span aria-hidden className="absolute inset-x-0 top-0 h-px bg-[linear-gradient(90deg,transparent,rgba(0,0,0,.1),transparent)] sm:hidden" />
              <span aria-hidden className="absolute inset-y-2 left-0 hidden w-px bg-[linear-gradient(180deg,transparent,rgba(0,0,0,.12),transparent)] sm:block" />
            </>
          )}
          <div className="h-7 shrink-0">{c.visual}</div>
          <div>
            <p className="font-display text-[17px] font-semibold tracking-[-0.02em]">{c.title}</p>
            <p className="mt-1 text-[13px] leading-snug text-muted">{c.body}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
