"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Owl, { Avatar } from "./Owl";
import { waLink } from "@/lib/site";

const actions = [
  { label: "Start a project", sub: "Get a quote in 24 hours", href: "/contact" },
  { label: "Order tech", sub: "Chargers, audio, accessories", href: waLink("Hi Buddy, I'd like to order from the store."), external: true },
  { label: "Ask a question", sub: "Chat to us on WhatsApp", href: waLink("Hi Buddy, I have a question."), external: true },
];

/** Buddy lives in the corner: pops in, bobs, says hi once, and opens a quick-help card. */
export default function BuddyHelper() {
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(false);
  const [open, setOpen] = useState(false);
  const [hint, setHint] = useState(false);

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

  return (
    <div className="fixed bottom-4 right-4 z-[60] flex flex-col items-end gap-3 md:bottom-6 md:right-6">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 380, damping: 30 }}
            style={{ transformOrigin: "bottom right" }}
            className="card w-[min(340px,calc(100vw-2rem))] overflow-hidden"
            role="dialog"
            aria-label="Buddy quick help"
          >
            <div className="flex items-center gap-3 bg-surface px-5 pt-4">
              <Owl pose="portrait" className="aspect-square w-24 shrink-0" sizes="96px" tilt={false} />
              <div className="pb-3">
                <p className="text-lg font-semibold tracking-tight">Howzit! I&apos;m Buddy.</p>
                <p className="text-[14px] text-muted">How can I help today?</p>
              </div>
            </div>
            <ul className="p-2">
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
                const cls = "group flex items-center justify-between rounded-2xl px-4 py-3 transition-colors hover:bg-surface";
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
              aria-label={open ? "Close Buddy" : "Open Buddy quick help"}
              aria-expanded={open}
              initial={{ scale: 0, rotate: -30 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 300, damping: 16 }}
              whileHover={{ scale: 1.08, rotate: -6 }}
              whileTap={{ scale: 0.9 }}
              className="relative grid h-16 w-16 place-items-center rounded-full bg-white shadow-[0_0_0_1px_rgba(0,0,0,.06),0_16px_40px_-14px_rgba(0,0,0,.35)]"
            >
              <motion.span
                animate={reduce || open ? undefined : { y: [0, -3, 0] }}
                transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
                className="block"
              >
                <AnimatePresence mode="wait" initial={false}>
                  {open ? (
                    <motion.span key="x" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} className="block text-2xl leading-none">
                      ×
                    </motion.span>
                  ) : (
                    <motion.span key="a" initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.6, opacity: 0 }} className="block">
                      <Avatar className="h-14 w-14" />
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.span>
            </motion.button>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
