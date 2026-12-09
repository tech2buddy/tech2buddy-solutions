"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Avatar } from "./Owl";
import { offerFor } from "@/lib/pricing";
import { waLink } from "@/lib/site";

/**
 * "Help me choose": two plain-language questions from Buddy, then one clear next step.
 * Anyone can open it from anywhere (home, menu, Buddy, the end of every page) with openGuide().
 */

const EVENT = "t2b:guide";
export const openGuide = () => window.dispatchEvent(new Event(EVENT));

type Action = { label: string; href: string };
type Result = {
  kind: "result";
  division: "Studio" | "Store" | "For business" | "Tech2Buddy";
  title: string;
  why: string;
  offer?: string; // pricing.ts type: shows "from" and timeline
  primary: Action;
  secondary?: Action;
};
type Question = { kind: "question"; title: string; options: { label: string; sub?: string; next: Node }[] };
type Node = Question | Result;

const project = (type: string): Action => ({ label: "Tell us about it", href: `/contact?type=${encodeURIComponent(type)}` });

const tree: Question = {
  kind: "question",
  title: "What brings you here today?",
  options: [
    {
      label: "I need a website, app or system",
      sub: "Something built for my business",
      next: {
        kind: "question",
        title: "Where are you starting from?",
        options: [
          {
            label: "We're not online yet",
            sub: "Or our website is outdated",
            next: {
              kind: "result",
              division: "Studio",
              title: "A website",
              why: "A fast website that works well on phones, shows who you are, and gets customers to call, WhatsApp or book.",
              offer: "Website",
              primary: project("Website"),
              secondary: { label: "See websites we've built", href: "/work" },
            },
          },
          {
            label: "Spreadsheets, paperwork, WhatsApp chaos",
            sub: "We still do everything by hand",
            next: {
              kind: "result",
              division: "Studio",
              title: "A business system",
              why: "Your quoting, stock, orders or bookings in one simple system, so you spend less time on admin.",
              offer: "Business system",
              primary: project("Business system"),
              secondary: { label: "How we work", href: "/services#process" },
            },
          },
          {
            label: "I have an app idea",
            sub: "For customers or for staff",
            next: {
              kind: "result",
              division: "Studio",
              title: "An app",
              why: "We'll help you shape the idea, then design and build it for phones, the web, or both.",
              offer: "Mobile app",
              primary: project("Mobile app"),
              secondary: { label: "Compare all prices", href: "/services#pricing" },
            },
          },
          {
            label: "Our site needs fixing or looking after",
            sub: "Updates, hosting, small changes",
            next: {
              kind: "result",
              division: "Studio",
              title: "A care plan",
              why: "We host it, back it up, keep it secure and make your small changes every month.",
              offer: "Care plan",
              primary: project("Care plan"),
              secondary: { label: "What's included", href: "/services#pricing" },
            },
          },
        ],
      },
    },
    {
      label: "I want to buy tech",
      sub: "Chargers, earphones, cables, cases",
      next: {
        kind: "question",
        title: "Who is it for?",
        options: [
          {
            label: "Just for me",
            sub: "One or two items",
            next: {
              kind: "result",
              division: "Store",
              title: "The shop",
              why: "Pick what you need, add it to your basket and check out online. We deliver, or have it ready to collect.",
              primary: { label: "Open the shop", href: "/store/shop" },
              secondary: { label: "Ask about a product", href: waLink("Hi Tech2Buddy, do you stock ...?") },
            },
          },
          {
            label: "For my team or office",
            sub: "Bulk, with proper invoices",
            next: {
              kind: "result",
              division: "For business",
              title: "A bulk tech quote",
              why: "Better prices on bigger orders, a proper quote, invoices against your purchase order, and delivery.",
              offer: "Bulk tech supply",
              primary: { label: "Request a bulk quote", href: waLink("Hi Tech2Buddy, I'd like a quote for a bulk order.") },
              secondary: { label: "How we work with companies", href: "/business" },
            },
          },
        ],
      },
    },
    {
      label: "I'm buying for a company or government",
      sub: "Quotes, POs, RFQs or tenders",
      next: {
        kind: "question",
        title: "What do you need?",
        options: [
          {
            label: "Software built",
            sub: "A site, portal or system",
            next: {
              kind: "result",
              division: "For business",
              title: "Buying for your organisation",
              why: "Formal quotes, contracts and our company documents, ready for your finance team.",
              primary: { label: "See how we work with companies", href: "/business" },
              secondary: project("Business system"),
            },
          },
          {
            label: "Tech supplied in bulk",
            sub: "Accessories for staff",
            next: {
              kind: "result",
              division: "For business",
              title: "A bulk tech quote",
              why: "Better prices on bigger orders, a proper quote, invoices against your purchase order, and delivery.",
              offer: "Bulk tech supply",
              primary: { label: "Request a bulk quote", href: waLink("Hi Tech2Buddy, I'd like a quote for a bulk order.") },
              secondary: { label: "Our company documents", href: "/business" },
            },
          },
          {
            label: "We have a tender or RFQ",
            sub: "Or want a partner on one",
            next: {
              kind: "result",
              division: "For business",
              title: "Tenders and partnerships",
              why: "Send us the brief. We'll respond with all the documents you need, or partner with you on the bid.",
              offer: "Tender / partnership",
              primary: project("Tender / partnership"),
              secondary: { label: "Our company documents", href: "/business" },
            },
          },
        ],
      },
    },
    {
      label: "I'm not sure yet",
      sub: "Help me figure it out",
      next: {
        kind: "question",
        title: "What's giving you the biggest headache?",
        options: [
          {
            label: "Too much paperwork and admin",
            next: {
              kind: "result",
              division: "Studio",
              title: "A business system",
              why: "We turn the forms, spreadsheets and back-and-forth into one simple system your team actually uses.",
              offer: "Business system",
              primary: project("Business system"),
              secondary: { label: "See examples", href: "/work" },
            },
          },
          {
            label: "Customers can't find us online",
            next: {
              kind: "result",
              division: "Studio",
              title: "A website",
              why: "A fast site that shows up on Google and turns visitors into WhatsApp messages and calls.",
              offer: "Website",
              primary: project("Website"),
              secondary: { label: "See websites we've built", href: "/work" },
            },
          },
          {
            label: "Orders or bookings are a mess",
            next: {
              kind: "result",
              division: "Studio",
              title: "An online ordering or booking portal",
              why: "Customers order or book by themselves, you see everything in one place, and nothing gets lost in WhatsApp chats.",
              offer: "Web app / portal",
              primary: project("Web app / portal"),
              secondary: { label: "Compare all prices", href: "/services#pricing" },
            },
          },
          {
            label: "I just need a charger or gadget",
            next: {
              kind: "result",
              division: "Store",
              title: "The shop",
              why: "Chargers, power banks, earphones, cables and cases at fair prices. Order online.",
              primary: { label: "Open the shop", href: "/store/shop" },
            },
          },
          {
            label: "Just looking around",
            next: {
              kind: "result",
              division: "Tech2Buddy",
              title: "Start with our story",
              why: "We build software for South African businesses and sell everyday tech. Have a look around, no pressure.",
              primary: { label: "Meet Tech2Buddy", href: "/about" },
              secondary: { label: "See our work", href: "/work" },
            },
          },
        ],
      },
    },
  ],
};

const ease = [0.2, 0.8, 0.2, 1] as const;

function Go({ a, primary, onDone }: { a: Action; primary?: boolean; onDone: () => void }) {
  const cls = primary
    ? "flex h-12 w-full items-center justify-center gap-2 rounded-full bg-blue px-6 text-[15px] font-medium text-white transition-colors hover:bg-[#1f49f0]"
    : "flex h-12 w-full items-center justify-center rounded-full bg-surface px-6 text-[15px] font-medium transition-colors hover:bg-black/[0.07]";
  const external = a.href.startsWith("http");
  return external ? (
    <a href={a.href} target="_blank" rel="noreferrer" className={cls} onClick={onDone}>
      {a.label}
      {primary && <span aria-hidden>→</span>}
    </a>
  ) : (
    <Link href={a.href} className={cls} onClick={onDone}>
      {a.label}
      {primary && <span aria-hidden>→</span>}
    </Link>
  );
}

export default function Guide() {
  const reduce = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [path, setPath] = useState<number[]>([]); // chosen option index at each step
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 0);
    const onOpen = () => {
      setPath([]);
      setOpen(true);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener(EVENT, onOpen);
    window.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(t);
      window.removeEventListener(EVENT, onOpen);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  // Keep the page behind still while the guide is open.
  useEffect(() => {
    if (!open) return;
    const html = document.documentElement;
    const prev = html.style.overflow;
    html.style.overflow = "hidden";
    return () => {
      html.style.overflow = prev;
    };
  }, [open]);

  let node: Node = tree;
  for (const i of path) node = (node as Question).options[i].next;
  const step = path.length;
  const close = () => setOpen(false);
  const o = node.kind === "result" && node.offer ? offerFor(node.offer) : undefined;

  if (!mounted) return null;
  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          data-lenis-prevent
          className="fixed inset-0 z-[90] flex items-end justify-center sm:items-center sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
        >
          <button type="button" aria-label="Close" onClick={close} className="absolute inset-0 bg-black/30 backdrop-blur-[2px]" />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Help me choose"
            initial={reduce ? false : { y: 40, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 30, opacity: 0, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 340, damping: 32 }}
            className="relative max-h-[92dvh] w-full overflow-y-auto rounded-t-[28px] bg-white p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-[0_40px_100px_-20px_rgba(0,0,0,.45)] sm:max-w-[520px] sm:rounded-[32px] sm:p-7"
          >
            {/* header */}
            <div className="flex items-center gap-3">
              <Avatar className="h-11 w-11" />
              <div className="min-w-0 flex-1">
                <p className="font-display text-[17px] font-semibold tracking-tight">Let&apos;s find what you need</p>
                <div className="mt-1.5 flex gap-1.5" aria-hidden>
                  {[0, 1, 2].map((s) => (
                    <span key={s} className={`h-1 rounded-full transition-all duration-500 ${s <= step ? "w-6 bg-blue" : "w-3 bg-black/10"}`} />
                  ))}
                </div>
              </div>
              <button type="button" onClick={close} aria-label="Close" className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-surface text-xl leading-none transition-colors hover:bg-black/[0.08]">
                ×
              </button>
            </div>

            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={path.join("-") || "root"}
                initial={reduce ? false : { opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -24 }}
                transition={{ duration: 0.28, ease }}
                className="mt-6"
              >
                {node.kind === "question" ? (
                  <>
                    <p className="font-display text-[26px] font-semibold leading-tight tracking-[-0.03em] sm:text-[30px]">{node.title}</p>
                    <ul className="mt-5 flex flex-col gap-2">
                      {node.options.map((opt, i) => (
                        <li key={opt.label}>
                          <button
                            type="button"
                            onClick={() => setPath([...path, i])}
                            className="group flex w-full items-center justify-between gap-4 rounded-2xl bg-surface px-4 py-3.5 text-left transition-colors hover:bg-[#eef2ff] active:scale-[0.99]"
                          >
                            <span>
                              <span className="block text-[16px] font-medium">{opt.label}</span>
                              {opt.sub && <span className="block text-[13px] text-muted">{opt.sub}</span>}
                            </span>
                            <span aria-hidden className="text-ink/30 transition-transform duration-300 group-hover:translate-x-1 group-hover:text-blue">
                              →
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </>
                ) : (
                  <>
                    <p className="eyebrow">Buddy suggests · {node.division}</p>
                    <p className="mt-2 font-display text-[30px] font-semibold leading-tight tracking-[-0.035em]">{node.title}</p>
                    <p className="mt-2 text-[16px] leading-relaxed text-muted">{node.why}</p>
                    {o && (
                      <dl className="mt-5 grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-line text-[14px]">
                        <div className="bg-surface px-4 py-3">
                          <dt className="text-muted">Starts from</dt>
                          <dd className="mt-0.5 font-semibold">
                            {o.from}
                            {o.unit}
                          </dd>
                        </div>
                        <div className="bg-surface px-4 py-3">
                          <dt className="text-muted">Typically</dt>
                          <dd className="mt-0.5 font-semibold">{o.duration}</dd>
                        </div>
                      </dl>
                    )}
                    <div className="mt-6 flex flex-col gap-2">
                      <Go a={node.primary} primary onDone={close} />
                      {node.secondary && <Go a={node.secondary} onDone={close} />}
                    </div>
                    <p className="mt-5 text-center text-[14px] text-muted">
                      Still unsure?{" "}
                      <a href={waLink("Hi Tech2Buddy, I'm not sure what I need. Can you help?")} target="_blank" rel="noreferrer" className="font-medium text-blue">
                        Talk to a person on WhatsApp
                      </a>
                    </p>
                  </>
                )}
              </motion.div>
            </AnimatePresence>

            {step > 0 && (
              <div className="mt-5 flex items-center justify-between border-t border-line pt-4 text-[14px] font-medium">
                <button type="button" onClick={() => setPath(path.slice(0, -1))} className="-mx-2 rounded-full px-2 py-2 text-muted transition-colors hover:text-ink">
                  ← Back
                </button>
                <button type="button" onClick={() => setPath([])} className="-mx-2 rounded-full px-2 py-2 text-muted transition-colors hover:text-ink">
                  Start over
                </button>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

/** A button that opens the guide, for use anywhere (server pages included). */
export function GuideButton({ className = "", children = "Help me choose" }: { className?: string; children?: React.ReactNode }) {
  return (
    <button type="button" onClick={openGuide} className={className}>
      {children}
    </button>
  );
}
