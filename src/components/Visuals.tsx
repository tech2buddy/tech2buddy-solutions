"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import Mark from "./Mark";
import { products, formatRand } from "@/lib/products";

/**
 * Live mini-interfaces. Instead of a mascot on every page, each one shows the actual work:
 * code turning into product, an order coming in, a quote getting signed, a build shipping.
 * They only animate while on screen, and show their finished state for reduced motion.
 */
function useLoop(total: number, ms: number, still: number) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.35 });
  const reduce = useReducedMotion();
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (!inView || reduce) return;
    const id = setInterval(() => setStep((s) => (s + 1) % total), ms);
    return () => clearInterval(id);
  }, [inView, reduce, total, ms]);
  return { ref, step: reduce ? still : step };
}

const pop = { initial: { opacity: 0, y: 10, scale: 0.96 }, animate: { opacity: 1, y: 0, scale: 1 }, exit: { opacity: 0, y: -6 }, transition: { type: "spring", stiffness: 380, damping: 28 } } as const;

function Chrome({ title, children, className = "" }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={`flex h-full w-full flex-col overflow-hidden rounded-[22px] bg-white shadow-[0_0_0_1px_rgba(0,0,0,.06),0_30px_60px_-30px_rgba(0,0,0,.25)] ${className}`}>
      <div className="flex items-center gap-1.5 border-b border-line px-4 py-3">
        <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
        <span className="ml-3 truncate font-mono text-[11px] text-muted">{title}</span>
      </div>
      {children}
    </div>
  );
}

/* ---------------------------------------------------------------- code → product */

const T = "#2f5bff"; // tags
const A = "#b45309"; // attributes
const S = "#059669"; // strings
const P = "#6e6e73"; // punctuation / text
const code: [string, string][][] = [
  [["<", P], ["Card", T], [" title", A], ["=", P], ['"Book a slot"', S], [">", P]],
  [["  <", P], ["Times", T], [" slots", A], ["={", P], ["today", "#1d1d1f"], ["} />", P]],
  [["  <", P], ["Button", T], [" onClick", A], ["={", P], ["book", "#1d1d1f"], ["}>", P]],
  [["    Confirm booking", "#1d1d1f"]],
  [["  </", P], ["Button", T], [">", P]],
  [["</", P], ["Card", T], [">", P]],
];
const slots = ["09:00", "10:30", "14:00"];

export function CodeToUI({ className = "" }: { className?: string }) {
  const { ref, step } = useLoop(14, 620, 11);
  const lines = Math.min(step, code.length);
  const preview = step >= 7;
  const picked = step >= 8;
  const booked = step >= 10;
  return (
    <div ref={ref} className={`relative h-full w-full ${className}`}>
      <Chrome title="Booking.tsx">
        <div className="flex-1 px-4 py-4 font-mono text-[11px] leading-[1.9] sm:text-[12px]">
          {code.map((line, i) => (
            <div key={i} className="flex whitespace-pre transition-opacity duration-300" style={{ opacity: i < lines ? 1 : 0 }}>
              <span className="mr-4 w-3 text-right text-ink/20">{i + 1}</span>
              {line.map(([t, c], j) => (
                <span key={j} style={{ color: c }}>
                  {t}
                </span>
              ))}
              {i === lines - 1 && !preview && <span className="ml-0.5 inline-block w-[7px] animate-pulse bg-blue/70" />}
            </div>
          ))}
        </div>
      </Chrome>
      <AnimatePresence>
        {preview && (
          <motion.div {...pop} className="absolute bottom-3 right-3 w-[62%] max-w-[260px] rounded-2xl bg-white p-4 shadow-[0_0_0_1px_rgba(0,0,0,.06),0_24px_50px_-20px_rgba(47,91,255,.45)]">
            <p className="text-[13px] font-semibold tracking-tight">Book a slot</p>
            <div className="mt-2.5 flex gap-1.5">
              {slots.map((s, i) => (
                <span key={s} className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors duration-300 ${picked && i === 1 ? "bg-ink text-white" : "bg-surface text-ink/70"}`}>
                  {s}
                </span>
              ))}
            </div>
            <div className={`mt-3 rounded-full py-2 text-center text-[12px] font-medium text-white transition-colors duration-500 ${booked ? "bg-[#10b981]" : "bg-blue"}`}>
              {booked ? "Booked ✓" : "Confirm booking"}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ---------------------------------------------------------------- whatsapp order */

const item = products[1];
type Msg = { at: number; me?: boolean; text?: string; product?: boolean };
const chat: Msg[] = [
  { at: 1, text: `Hi! Do you have the ${item.name} in stock?` },
  { at: 3, me: true, text: `Yes! ${formatRand(item.price)}, delivered tomorrow.` },
  { at: 4, me: true, product: true },
  { at: 5, text: "Perfect. 5 for the office please, with an invoice." },
  { at: 7, me: true, text: "Done ✓ Invoice is on its way." },
];

export function OrderChat({ className = "" }: { className?: string }) {
  const { ref, step } = useLoop(12, 950, 9);
  const typing = step === 2 || step === 6;
  const shown = chat.filter((m) => m.at <= step);
  return (
    <div ref={ref} className={`flex h-full w-full flex-col overflow-hidden rounded-[26px] bg-[#f4f1ec] shadow-[0_0_0_1px_rgba(0,0,0,.06),0_30px_60px_-30px_rgba(0,0,0,.25)] ${className}`}>
      <div className="flex items-center gap-3 bg-white px-4 py-3">
        <span className="grid h-9 w-9 place-items-center rounded-full bg-blue">
          <Mark size={24} tone="onBlue" track={false} blink={false} />
        </span>
        <div className="leading-tight">
          <p className="font-display text-[14px] font-semibold">Tech2Buddy</p>
          <p className="text-[11px] text-[#10b981]">{typing ? "typing…" : "online"}</p>
        </div>
      </div>
      <div className="flex flex-1 flex-col justify-end gap-2 overflow-hidden p-3">
        <AnimatePresence initial={false}>
          {shown.map((m) => (
            <motion.div key={m.at} layout {...pop} className={`max-w-[82%] ${m.me ? "self-end" : "self-start"}`}>
              {m.product ? (
                <div className="flex items-center gap-3 rounded-2xl bg-white p-2.5 pr-4 shadow-sm">
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-surface text-[11px] font-semibold text-blue">65W</span>
                  <div className="leading-tight">
                    <p className="text-[13px] font-semibold">{item.name}</p>
                    <p className="text-[11px] text-muted">{item.spec}</p>
                    <p className="mt-0.5 text-[12px] font-semibold">{formatRand(item.price)}</p>
                  </div>
                </div>
              ) : (
                <p className={`rounded-2xl px-3.5 py-2 text-[13px] leading-snug shadow-sm ${m.me ? "rounded-br-md bg-[#dbe4ff]" : "rounded-bl-md bg-white"}`}>{m.text}</p>
              )}
            </motion.div>
          ))}
          {typing && (
            <motion.div key="typing" layout {...pop} className="flex gap-1 self-end rounded-2xl rounded-br-md bg-[#dbe4ff] px-3.5 py-3">
              {[0, 1, 2].map((d) => (
                <motion.span key={d} className="h-1.5 w-1.5 rounded-full bg-blue/60" animate={{ y: [0, -3, 0] }} transition={{ duration: 0.6, repeat: Infinity, delay: d * 0.12 }} />
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- quote → signed */

const quote = [
  ["Discovery & UX design", 12000],
  ["Interface design", 18000],
  ["Build & integrations", 38000],
  ["Launch, training & docs", 6000],
] as const;
const subtotal = quote.reduce((n, [, v]) => n + v, 0);

export function QuoteDoc({ className = "" }: { className?: string }) {
  const { ref, step } = useLoop(12, 750, 9);
  const rows = Math.min(step, quote.length);
  const total = step >= 5;
  const signed = step >= 6;
  const stamped = step >= 7;
  return (
    <div ref={ref} className={`relative flex h-full w-full flex-col overflow-hidden rounded-[22px] bg-white p-5 shadow-[0_0_0_1px_rgba(0,0,0,.06),0_30px_60px_-30px_rgba(0,0,0,.25)] sm:p-6 ${className}`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="font-display text-[18px] font-semibold tracking-tight">Quotation</p>
          <p className="font-mono text-[11px] text-muted">
            Q-2026-014 · <span className="rounded-full bg-surface px-1.5 py-0.5 font-sans text-[10px] font-medium">Sample</span>
          </p>
        </div>
        <Mark size={30} track={false} blink={false} />
      </div>
      <div className="mt-4 space-y-2">
        {quote.map(([label, v], i) => (
          <div key={label} className="flex items-center justify-between text-[12.5px] transition-all duration-500" style={{ opacity: i < rows ? 1 : 0, transform: `translateY(${i < rows ? 0 : 6}px)` }}>
            <span className="text-ink/80">{label}</span>
            <span className="font-mono">{formatRand(v)}</span>
          </div>
        ))}
      </div>
      <div className="mt-3 border-t border-dashed border-line pt-3 transition-opacity duration-500" style={{ opacity: total ? 1 : 0 }}>
        <div className="flex justify-between text-[12px] text-muted">
          <span>VAT 15%</span>
          <span className="font-mono">{formatRand(subtotal * 0.15)}</span>
        </div>
        <div className="mt-1 flex justify-between text-[14px] font-semibold">
          <span>Total</span>
          <span className="font-mono">{formatRand(subtotal * 1.15)}</span>
        </div>
      </div>
      <div className="mt-auto flex items-end justify-between pt-4">
        <div>
          <svg viewBox="0 0 120 34" className="h-8 w-28" fill="none">
            <motion.path
              d="M4 24c8-14 14-18 16-12s-6 14-2 12 10-16 14-14-4 14 0 13 8-9 12-9 2 8 6 7 9-8 14-8 4 6 9 5 18-6 22-7"
              stroke="#1d1d1f"
              strokeWidth="1.8"
              strokeLinecap="round"
              initial={false}
              animate={{ pathLength: signed ? 1 : 0, opacity: signed ? 1 : 0 }}
              transition={{ duration: signed ? 0.8 : 0.2, ease: "easeInOut" }}
            />
          </svg>
          <p className="border-t border-line pt-1 text-[10px] text-muted">Client signature</p>
        </div>
        <AnimatePresence>
          {stamped && (
            <motion.span
              initial={{ opacity: 0, scale: 1.8, rotate: -24 }}
              animate={{ opacity: 1, scale: 1, rotate: -12 }}
              exit={{ opacity: 0 }}
              transition={{ type: "spring", stiffness: 420, damping: 18 }}
              className="rounded-lg border-2 border-[#10b981] px-2.5 py-1 font-display text-[13px] font-bold uppercase tracking-[0.12em] text-[#10b981]"
            >
              Accepted
            </motion.span>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- build pipeline */

const stages = ["Discover", "Design", "Build", "Test", "Launch", "Support"];
const logs = [
  "$ t2b kickoff --client acme",
  "✓ Brief, scope & fixed quote signed",
  "✓ Prototype approved (2 rounds)",
  "✓ 148 commits · weekly demos",
  "✓ 212 tests passing",
  "✓ Deployed to production in 41s",
  "✓ Handover, docs & training done",
];

export function BuildPipeline({ className = "" }: { className?: string }) {
  const { ref, step } = useLoop(10, 900, 7);
  const done = Math.min(step, stages.length);
  return (
    <div ref={ref} className={`flex w-full flex-col gap-4 ${className}`}>
      <div className="rounded-[22px] bg-white p-5 shadow-[0_0_0_1px_rgba(0,0,0,.06)]">
        <div className="relative flex justify-between">
          <div className="absolute left-3 right-3 top-3 h-[2px] bg-line" />
          <motion.div className="absolute left-3 top-3 h-[2px] bg-blue" animate={{ width: `calc((100% - 1.5rem) * ${done / (stages.length - 1 || 1)})` }} transition={{ duration: 0.6, ease: "easeInOut" }} style={{ maxWidth: "calc(100% - 1.5rem)" }} />
          {stages.map((s, i) => {
            const ok = i < done;
            const now = i === done;
            return (
              <div key={s} className="relative flex flex-col items-center gap-2">
                <span className={`grid h-6 w-6 place-items-center rounded-full text-[11px] font-semibold transition-colors duration-500 ${ok ? "bg-blue text-white" : now ? "bg-white text-blue ring-2 ring-blue" : "bg-white text-ink/30 ring-1 ring-line"}`}>
                  {ok ? "✓" : i + 1}
                </span>
                <span className={`text-[11px] font-medium transition-colors ${ok || now ? "text-ink" : "text-ink/35"}`}>{s}</span>
              </div>
            );
          })}
        </div>
      </div>
      <div className="h-[132px] overflow-hidden rounded-[22px] bg-ink p-5 font-mono text-[12px] leading-[1.9] text-white/80">
        <AnimatePresence initial={false}>
          {logs.slice(Math.max(0, Math.min(step, logs.length - 1) - 3), Math.min(step, logs.length - 1) + 1).map((l) => (
            <motion.p key={l} layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className={l.startsWith("$") ? "text-white/50" : ""}>
              {l.startsWith("✓") ? (
                <>
                  <span className="text-[#34d399]">✓</span>
                  {l.slice(1)}
                </>
              ) : (
                l
              )}
            </motion.p>
          ))}
        </AnimatePresence>
      </div>
      <p className="text-[11px] text-muted">Illustration of a typical project.</p>
    </div>
  );
}
