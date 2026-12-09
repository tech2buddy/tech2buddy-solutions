"use client";

import Link from "next/link";
import { FadeUp } from "./Reveal";
import { openGuide } from "./Guide";
import Swipe from "./Swipe";

type Place = "studio" | "work" | "store" | "business" | "about";

const doors: { id: Place; group: "studio" | "store" | "business" | "about"; href: string; eyebrow: string; title: string; body: string; tint: string }[] = [
  { id: "studio", group: "studio", href: "/services", eyebrow: "Studio", title: "Build software", body: "Websites, apps and business systems, with prices upfront.", tint: "#eef2ff" },
  { id: "store", group: "store", href: "/store/shop", eyebrow: "Store", title: "Buy tech", body: "Chargers, audio and accessories. Order online, delivered.", tint: "#fff6e6" },
  { id: "business", group: "business", href: "/business", eyebrow: "For business", title: "Buy for your organisation", body: "Quotes, purchase orders, RFQs, tenders and bulk orders.", tint: "#ecfdf5" },
];

/**
 * The end of every page: the other divisions, one tap away, plus Buddy's guide.
 * Nobody hits a dead end, whichever door they came in through.
 */
export default function Crossroads({ current }: { current: Place }) {
  const group = current === "work" ? "studio" : current;
  const others = doors.filter((d) => d.group !== group);
  return (
    <section className="mx-auto max-w-[1280px] px-5 pb-24 pt-8 md:px-8 md:pb-32" aria-labelledby="crossroads">
      <h2 id="crossroads" className="font-display text-2xl font-semibold tracking-[-0.03em] md:text-[28px]">
        Looking for something else?
      </h2>
      <Swipe className="mt-6" bp="sm" grid={`sm:grid-cols-2 sm:gap-3 ${others.length > 2 ? "lg:grid-cols-4" : "lg:grid-cols-3"}`} item="w-[78%] max-w-[300px]" label="Other parts of Tech2Buddy">
        {others.map((d, i) => (
          <FadeUp key={d.id} delay={i * 0.05} className="h-full">
            <Link href={d.href} className="group flex h-full items-start justify-between gap-4 rounded-[24px] p-6 transition-transform duration-500 ease-[cubic-bezier(.34,1.56,.64,1)] hover:-translate-y-1 tint" style={{ background: d.tint }}>
              <span>
                <span className="eyebrow block">{d.eyebrow}</span>
                <span className="mt-1.5 block text-xl font-semibold tracking-tight">{d.title}</span>
                <span className="mt-1 block text-[14px] leading-relaxed text-muted">{d.body}</span>
              </span>
              <span aria-hidden className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white transition-all duration-500 group-hover:-rotate-45 group-hover:bg-ink group-hover:text-white">
                →
              </span>
            </Link>
          </FadeUp>
        ))}
        <FadeUp delay={others.length * 0.05} className="h-full">
          <button
            type="button"
            onClick={openGuide}
            className="group flex h-full w-full items-start justify-between gap-4 rounded-[24px] bg-ink p-6 text-left text-white transition-transform duration-500 ease-[cubic-bezier(.34,1.56,.64,1)] hover:-translate-y-1"
          >
            <span>
              <span className="block text-[13px] font-semibold text-white/50">Not sure?</span>
              <span className="mt-1.5 block text-xl font-semibold tracking-tight">Help me choose</span>
              <span className="mt-1 block text-[14px] leading-relaxed text-white/60">Answer two quick questions and Buddy will point the way.</span>
            </span>
            <span aria-hidden className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white text-ink transition-all duration-500 group-hover:-rotate-45 group-hover:bg-blue group-hover:text-white">
              →
            </span>
          </button>
        </FadeUp>
      </Swipe>
    </section>
  );
}
