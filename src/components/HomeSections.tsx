"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { motion } from "motion/react";
import Mark from "./Mark";
import { CodeToUI, OrderOnline, QuoteDoc } from "./Visuals";
import Button from "./Button";
import { openGuide } from "./Guide";
import Swipe from "./Swipe";
import { RevealLines, FadeUp } from "./Reveal";
import { Showcase } from "./Work";
import { projects } from "@/lib/work";
import { site, waLink } from "@/lib/site";

const paths: { href: string; visual: React.ReactNode; eyebrow: string; title: string; body: string; who: string; tint: string }[] = [
  { href: "/services", visual: <CodeToUI />, eyebrow: "Studio", title: "Build software", body: "Websites, apps and business systems, engineered to last.", who: "For business owners and teams", tint: "#eef2ff" },
  { href: "/store", visual: <OrderOnline />, eyebrow: "Store", title: "Buy tech", body: "Chargers, audio and accessories, delivered. Bulk orders welcome.", who: "For students, staff and anyone", tint: "#fff6e6" },
  { href: "/business", visual: <QuoteDoc />, eyebrow: "For business", title: "Procure with us", body: "Quotes, contracts, RFQs and tenders, done properly.", who: "For procurement and government", tint: "#ecfdf5" },
];

export function Paths() {
  return (
    <section className="mx-auto max-w-[1280px] px-5 pt-28 md:px-8 md:pt-36">
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <h2 className="h-section">
          <RevealLines lines={["One team.", <span key="2" className="text-muted">Three ways to work with us.</span>]} />
        </h2>
      </div>
      <Swipe className="mt-10 md:mt-12" bp="md" grid="md:grid-cols-3 md:gap-4" item="w-[84%] max-w-[360px]" label="Ways to work with us">
        {paths.map((p, i) => (
          <FadeUp key={p.href} delay={i * 0.08} className="h-full">
            <Link href={p.href} className="group relative flex h-full flex-col overflow-hidden rounded-[28px] p-6 md:rounded-[32px] md:p-7 transition-shadow duration-500 hover:shadow-[0_30px_60px_-30px_rgba(0,0,0,.3)]" style={{ background: p.tint }}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="eyebrow">{p.eyebrow}</p>
                <span className="rounded-full bg-white/70 px-2.5 py-1 text-[12px] font-medium text-ink/70">{p.who}</span>
              </div>
              <h3 className="mt-2 text-[28px] font-semibold tracking-[-0.035em] md:text-3xl">{p.title}</h3>
              <p className="mt-2 max-w-[28ch] text-[15px] leading-relaxed text-muted">{p.body}</p>
              <div className="relative mb-14 mt-6 aspect-[5/4] w-full transition-transform md:mt-8 duration-700 ease-[cubic-bezier(.34,1.56,.64,1)] group-hover:-translate-y-2 group-hover:scale-[1.02]">
                {p.visual}
              </div>
              <span className="absolute bottom-6 right-6 grid h-12 w-12 place-items-center rounded-full bg-white text-lg shadow-sm transition-all duration-500 group-hover:rotate-[-45deg] group-hover:bg-ink group-hover:text-white">
                →
              </span>
            </Link>
          </FadeUp>
        ))}
      </Swipe>

      {/* The fourth door: for anyone who doesn't know which of the three they need */}
      <FadeUp className="mt-4">
        <button
          type="button"
          onClick={openGuide}
          className="group flex w-full flex-col gap-5 rounded-[32px] bg-ink p-7 text-left text-white transition-shadow duration-500 hover:shadow-[0_30px_60px_-30px_rgba(0,0,0,.5)] sm:flex-row sm:items-center sm:justify-between md:px-10 md:py-8"
        >
          <span className="flex items-center gap-4">
            <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-white">
              <Mark size={40} track={false} />
            </span>
            <span>
              <span className="block font-display text-2xl font-semibold tracking-[-0.03em] md:text-[28px]">Not sure where to start?</span>
              <span className="mt-1 block text-[15px] text-white/60">Answer two quick questions and Buddy will point you to the right place.</span>
            </span>
          </span>
          <span className="inline-flex h-12 shrink-0 items-center justify-center gap-2 self-start rounded-full bg-white px-6 text-[15px] font-medium text-ink transition-colors group-hover:bg-blue group-hover:text-white sm:self-auto">
            Help me choose <span aria-hidden>→</span>
          </span>
        </button>
      </FadeUp>
    </section>
  );
}

// Lines the first card up with the page content. % (not vw) so it stays right when the page is zoomed.
const gutter = "max(1.25rem, calc((100% - 1280px) / 2 + 2rem))";

export function FeaturedWork() {
  const track = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);
  const go = (dir: number) => {
    const el = track.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>("[data-card]");
    el.scrollBy({ left: dir * ((card?.offsetWidth ?? 400) + 16), behavior: "smooth" });
  };
  return (
    <section className="pt-28 md:pt-36">
      <div className="mx-auto flex max-w-[1280px] flex-col justify-between gap-6 px-5 md:flex-row md:items-end md:px-8">
        <div>
          <p className="eyebrow">Selected work</p>
          <h2 className="h-section mt-4">
            <RevealLines lines={["Built to perform."]} />
          </h2>
        </div>
        <div className="flex items-center gap-3">
          {[-1, 1].map((d) => (
            <button
              key={d}
              onClick={() => go(d)}
              aria-label={d < 0 ? "Previous project" : "Next project"}
              className="grid h-12 w-12 place-items-center rounded-full bg-surface text-lg transition hover:bg-ink hover:text-white active:scale-90"
            >
              {d < 0 ? "←" : "→"}
            </button>
          ))}
          <Button href="/work" variant="ghost" arrow>
            All work
          </Button>
        </div>
      </div>

      <div
        ref={track}
        onScroll={(e) => {
          const el = e.currentTarget;
          setAt(Math.round((el.scrollLeft / Math.max(1, el.scrollWidth - el.clientWidth)) * (projects.length - 1)));
        }}
        className="no-scrollbar mt-12 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth pb-4"
        style={{ paddingInline: gutter, scrollPaddingInline: gutter }}
      >
        {projects.map((p) => (
          <Link key={p.slug} href="/work" data-card className="group w-[85vw] shrink-0 snap-start sm:w-[520px] lg:w-[600px]">
            <div className="aspect-[4/3] overflow-hidden rounded-[28px] transition-transform duration-700 ease-[cubic-bezier(.2,.8,.2,1)] group-hover:scale-[0.985]">
              <Showcase p={p} />
            </div>
            <div className="mt-5 flex items-start justify-between gap-4 px-1">
              <div>
                <p className="text-[13px] text-muted">
                  {p.category} · {p.year}
                  {p.concept && <span className="ml-2 rounded-full bg-surface px-2 py-0.5 text-[12px] font-medium text-ink/70">Concept</span>}
                </p>
                <h3 className="mt-1 text-2xl font-semibold tracking-[-0.03em]">{p.title}</h3>
              </div>
              <span className="mt-2 text-xl text-ink/25 transition-all duration-500 group-hover:translate-x-1 group-hover:text-blue">→</span>
            </div>
          </Link>
        ))}
      </div>
      <div className="mx-auto mt-6 flex max-w-[1280px] gap-1.5 px-5 md:px-8">
        {projects.map((p, i) => (
          <motion.span key={p.slug} animate={{ width: i === at ? 28 : 8, opacity: i === at ? 1 : 0.25 }} className="h-2 rounded-full bg-ink" />
        ))}
      </div>
    </section>
  );
}

const promises = [
  { k: "Fixed price", v: "A clear quote before we start. No surprise invoices." },
  { k: "Signed contract", v: "Scope, timeline and NDA agreed in writing." },
  { k: "You own it", v: "All code, design and accounts handed over to you." },
  { k: "Proper paperwork", v: "Formal quotes, invoices and your PO process, finance-ready." },
];

export function Promises() {
  return (
    <section className="mx-auto max-w-[1280px] px-5 pt-28 md:px-8 md:pt-36">
      <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div>
          <p className="eyebrow">Why teams choose us</p>
          <h2 className="h-section mt-4">
            <RevealLines lines={["No surprises.", <span key="2" className="text-muted">In writing.</span>]} />
          </h2>
        </div>
        <p className="max-w-sm text-muted">
          Trading since {site.founded}. We started by selling tech to students; now we build the software businesses run on.{" "}
          <Link href="/about" className="font-medium text-ink underline decoration-line underline-offset-4 hover:decoration-ink">
            Our story
          </Link>
        </p>
      </div>
      {site.traction.length > 0 && (
        <div className="mb-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {site.traction.map((t) => (
            <div key={t.label} className="panel p-7">
              <p className="font-display text-5xl font-semibold tracking-[-0.04em]">{t.value}</p>
              <p className="mt-2 text-muted">{t.label}</p>
            </div>
          ))}
        </div>
      )}
      <div className="grid grid-cols-2 gap-px overflow-hidden rounded-[28px] bg-line ring-1 ring-line md:rounded-[32px] lg:grid-cols-4">
        {promises.map((p, i) => (
          <FadeUp key={p.k} delay={i * 0.06} className="h-full">
            <div className="group h-full bg-white p-4 transition-colors duration-500 hover:bg-surface sm:p-7">
              <span className="grid h-8 w-8 place-items-center rounded-full bg-blue/10 text-[14px] text-blue transition-transform duration-500 group-hover:scale-110 group-hover:rotate-12 sm:h-10 sm:w-10 sm:text-base">✓</span>
              <p className="mt-3 text-[15px] font-semibold leading-tight tracking-tight sm:mt-5 sm:text-xl">{p.k}</p>
              <p className="mt-1 text-[13px] leading-snug text-muted sm:mt-1.5 sm:text-[15px] sm:leading-relaxed">{p.v}</p>
            </div>
          </FadeUp>
        ))}
      </div>
    </section>
  );
}

export function HomeCTA() {
  const eyes = useRef<{ look: (x: number, y: number) => void; blink: () => void } | null>(null);
  return (
    <section className="mx-auto max-w-[1280px] px-5 py-20 md:px-8 md:py-36">
      <div className="panel relative grid items-center gap-8 overflow-hidden p-7 md:grid-cols-12 md:gap-10 md:p-14">
        <div className="relative md:col-span-7">
          <div className="mb-5 md:hidden">
            <Mark size={52} />
          </div>
          <h2 className="h-section">
            <RevealLines lines={["Got an idea?", <span key="2" className="text-muted">We&apos;re all eyes.</span>]} />
          </h2>
          <p className="mt-5 max-w-md text-lg leading-relaxed text-muted">
            Tell us what you&apos;re building. Within 24 hours you get a reply from the person who&apos;ll build it, with next steps and a ballpark.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button href="/contact" size="lg" pulse arrow>
              Start a project
            </Button>
            <Button href={waLink("Hi Tech2Buddy! I have a project idea.")} variant="light" size="lg">
              WhatsApp us
            </Button>
          </div>
        </div>
        <div className="relative mx-auto hidden aspect-square w-full max-w-[340px] place-items-center md:col-span-5 md:grid">
          {/* soft halo rings behind the mark */}
          {[1, 0.78, 0.56].map((s, i) => (
            <motion.span
              key={s}
              className="absolute rounded-full border border-blue/15"
              style={{ width: `${s * 100}%`, height: `${s * 100}%` }}
              animate={{ scale: [1, 1.04, 1], opacity: [0.6, 1, 0.6] }}
              transition={{ duration: 4, repeat: Infinity, delay: i * 0.5, ease: "easeInOut" }}
            />
          ))}
          <button type="button" aria-label="Blink" onClick={() => eyes.current?.blink()} className="relative w-[52%] transition-transform duration-500 ease-[cubic-bezier(.34,1.56,.64,1)] hover:scale-105 active:scale-95">
            <Mark size="100%" lookRef={eyes} />
          </button>
        </div>
      </div>
    </section>
  );
}
