"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Owl, { Avatar } from "./Owl";
import { waLink } from "@/lib/site";
import { openGuide } from "./Guide";

const actions = [
  { label: "Start a project", sub: "Get a quote in 24 hours", href: "/contact" },
  { label: "Shop tech", sub: "Order chargers, audio and accessories online", href: "/store/shop" },
  { label: "Ask a question", sub: "Chat to us on WhatsApp", href: waLink("Hi Buddy, I have a question."), external: true },
];

/** Buddy lives in the corner: pops in, bobs, says hi once, and opens a quick-help card. */
export default function BuddyHelper() {
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(false);
  const [open, setOpen] = useState(false);
  const [hint, setHint] = useState(false);
  const path = usePathname();

  useEffect(() => {
    const a = setTimeout(() => setShown(true), 1600);
    const b = setTimeout(() => setHint(true), 7000);
    const c = setTimeout(() => setHint(false), 13000);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(a);
      clearTimeout(b);
      clearTimeout(c);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  // stay out of the way while someone is paying
  if (path.startsWith("/store/checkout")) return null;

  return (
    <div className="buddy-helper fixed bottom-4 right-4 z-[60] flex flex-col items-end gap-3 md:bottom-6 md:right-6">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 380, damping: 30 }}
            style={{ transformOrigin: "bottom right" }}
            className="liquid-glass w-[min(340px,calc(100vw-2rem))] overflow-hidden rounded-[28px]"
            role="dialog"
            aria-label="Buddy quick help"
          >
            <div className="flex items-center gap-4 border-b border-white/50 p-4 dark:border-white/10">
              <span className="block shrink-0 overflow-hidden rounded-2xl bg-[#fff] shadow-[0_6px_16px_-8px_rgba(20,24,60,.35)] ring-1 ring-white">
                <Owl pose="portrait" className="aspect-square w-[72px]" sizes="72px" tilt={false} />
              </span>
              <div>
                <p className="text-lg font-semibold tracking-tight">Howzit! I&apos;m Buddy.</p>
                <p className="text-[14px] text-muted">How can I help today?</p>
              </div>
            </div>
            <ul className="p-2">
              <motion.li initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.02 }}>
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    openGuide();
                  }}
                  className="group flex w-full items-center justify-between rounded-2xl bg-white/60 px-4 py-3 text-left shadow-[inset_0_1px_0_rgba(255,255,255,.9),0_1px_2px_rgba(20,24,60,.06)] transition-colors hover:bg-white/80 dark:bg-white/10 dark:shadow-[inset_0_1px_0_rgba(255,255,255,.12)] dark:hover:bg-white/15"
                >
                  <span>
                    <span className="block font-medium">Help me find what I need</span>
                    <span className="block text-[13px] text-muted">Two quick questions</span>
                  </span>
                  <span className="text-blue transition-transform duration-300 group-hover:translate-x-1">→</span>
                </button>
              </motion.li>
              {actions.map((a, i) => {
                const inner = (
                  <>
                    <span>
                      <span className="block font-medium">{a.label}</span>
                      <span className="block text-[13px] text-muted">{a.sub}</span>
                    </span>
                    <span className="text-ink/30 transition-transform duration-300 group-hover:translate-x-1 group-hover:text-blue">→</span>
                  </>
                );
                const cls = "group flex items-center justify-between rounded-2xl px-4 py-3 transition-colors hover:bg-white/50 dark:hover:bg-white/10";
                return (
                  <motion.li key={a.label} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.08 + i * 0.06 }}>
                    {a.external ? (
                      <a href={a.href} target="_blank" rel="noreferrer" className={cls}>
                        {inner}
                      </a>
                    ) : (
                      <Link href={a.href} className={cls} onClick={() => setOpen(false)}>
                        {inner}
                      </Link>
                    )}
                  </motion.li>
                );
              })}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex items-center gap-3">
        <AnimatePresence>
          {hint && !open && (
            <motion.button
              onClick={() => {
                setOpen(true);
                setHint(false);
              }}
              initial={{ opacity: 0, x: 10, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 6, scale: 0.95 }}
              className="glass hidden rounded-2xl rounded-br-md px-4 py-2.5 text-[14px] font-medium sm:block"
            >
              Need a hand? 👋
            </motion.button>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {shown && (
            <motion.button
              onClick={() => {
                setOpen((o) => !o);
                setHint(false);
              }}
              aria-label={open ? "Close help" : "Help and chat: open Buddy's quick help"}
              aria-expanded={open}
              initial={{ scale: 0, rotate: -30 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 300, damping: 16 }}
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.94 }}
              className={`relative flex h-11 items-center justify-center rounded-full text-white shadow-[0_10px_24px_-10px_rgba(47,91,255,.7)] sm:h-12 transition-[background-color,width,padding] duration-300 ${
                open ? "w-11 bg-ink sm:w-12" : "gap-2 bg-blue pl-3 pr-4"
              }`}
            >
              <AnimatePresence mode="wait" initial={false}>
                {open ? (
                  <motion.span key="x" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} className="block text-xl leading-none">
                    ×
                  </motion.span>
                ) : (
                  <motion.span key="a" initial={{ scale: 0.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.7, opacity: 0 }} className="flex items-center gap-2">
                    {/* a chat bubble with Buddy "typing" in it: reads as help/chat at a glance */}
                    <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0" fill="none" aria-hidden>
                      <path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-4.2 3.2A.5.5 0 0 1 5 19.8V17h-.5" fill="#fff" fillOpacity=".18" />
                      <path d="M6.5 4h11A2.5 2.5 0 0 1 20 6.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-4.2 3.2a.5.5 0 0 1-.8-.4V17A2.5 2.5 0 0 1 4 14.5v-8A2.5 2.5 0 0 1 6.5 4Z" stroke="#fff" strokeWidth="1.8" strokeLinejoin="round" />
                      {[8.5, 12, 15.5].map((cx, k) => (
                        <motion.circle
                          key={cx}
                          cx={cx}
                          cy="10.5"
                          r="1.25"
                          fill="#fff"
                          animate={reduce ? undefined : { opacity: [0.35, 1, 0.35] }}
                          transition={{ duration: 1.2, repeat: Infinity, delay: k * 0.18 }}
                        />
                      ))}
                    </svg>
                    <span className="whitespace-nowrap text-[14px] font-semibold">
                      Help<span className="hidden sm:inline"> &amp; chat</span>
                    </span>
                  </motion.span>
                )}
              </AnimatePresence>
              {/* Buddy's face on the corner, with an "online" dot */}
              {!open && (
                <span className="absolute -left-1.5 -top-1.5 block rounded-full bg-white p-[2px] shadow-[0_4px_10px_-4px_rgba(0,0,0,.4)]">
                  <Avatar className="h-5 w-5" />
                  <span className="absolute -bottom-px -right-px h-2 w-2 rounded-full bg-[#22c55e] ring-[1.5px] ring-white" />
                </span>
              )}
            </motion.button>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
