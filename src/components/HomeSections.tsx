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
  { href: "/services", visual: <CodeToUI />, eyebrow: "Studio", title: "Build software", body: "Websites, apps and systems that keep working long after launch.", who: "For business owners and teams", tint: "#eef2ff" },
  { href: "/store", visual: <OrderOnline />, eyebrow: "Store", title: "Buy tech", body: "Chargers, earphones and accessories, delivered to you. Buying in bulk? Just ask.", who: "For anyone who needs tech", tint: "#fff6e6" },
  { href: "/business", visual: <QuoteDoc />, eyebrow: "For business", title: "Buy for your organisation", body: "Quotes, purchase orders, RFQs and tenders, with all the paperwork you need.", who: "For procurement teams and government", tint: "#ecfdf5" },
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
            <Link href={p.href} className="group relative flex h-full flex-col overflow-hidden rounded-[28px] p-6 md:rounded-[32px] md:p-7 transition-shadow duration-500 hover:shadow-[0_30px_60px_-30px_rgba(0,0,0,.3)] tint" style={{ background: p.tint }}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="eyebrow">{p.eyebrow}</p>
                <span className="rounded-full bg-white/70 px-2.5 py-1 text-[12px] font-medium text-ink/70 dark:bg-white/10">{p.who}</span>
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
            <RevealLines lines={["Things we've built."]} />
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
        className="no-scrollbar mt-12 flex snap-x snap-mandatory gap-4 overflow-x-auto overflow-y-hidden overscroll-x-contain scroll-smooth pb-4"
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
          <motion.span key={p.slug} animate={{ width: i === at ? 28 : 8, opacity: i === at ? 1 : 0.25 }} className="h-2 rounded-full bg-current text-ink" />
        ))}
      </div>
    </section>
  );
}

const promises = [
  { k: "Fixed price", v: "A clear quote before we start. No surprise invoices." },
  { k: "Signed contract", v: "What we'll build and by when, agreed in writing. We'll sign an NDA too." },
  { k: "You own it", v: "When it's done, the code, designs and accounts are yours." },
  { k: "Proper paperwork", v: "Proper quotes and invoices, and we work with your purchase orders." },
];

export function Promises() {
  return (
    <section className="mx-auto max-w-[1280px] px-5 pt-28 md:px-8 md:pt-36">
      <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div>
          <p className="eyebrow">Why people work with us</p>
          <h2 className="h-section mt-4">
            <RevealLines lines={["No surprises.", <span key="2" className="text-muted">In writing.</span>]} />
          </h2>
        </div>
        <p className="max-w-sm text-muted">
          We&apos;ve been in business since {site.founded}. We started out selling tech to fellow students, and today we build software for businesses too.{" "}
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
  return (
    <section className="mx-auto max-w-[1280px] px-5 py-16 md:px-8 md:py-24">
      <div className="relative isolate overflow-hidden rounded-[28px] bg-blue px-7 py-10 text-white sm:px-10 md:rounded-[36px] md:px-14 md:py-14">
        {/* the owl, big and faint behind the words, still watching your cursor */}
        <div aria-hidden className="pointer-events-none absolute -right-[18%] top-1/2 -z-10 w-[85%] max-w-[460px] -translate-y-1/2 opacity-[0.16] sm:-right-[6%] sm:w-[55%] md:right-[2%] md:w-[38%]">
          <Mark size="100%" tone="onBlue" />
        </div>
        <h2 className="text-[clamp(2.2rem,5vw,3.8rem)] font-semibold leading-[0.95] tracking-[-0.045em]">
          <RevealLines lines={["Got an idea?", <span key="2" className="text-white/60">We&apos;re all eyes.</span>]} />
        </h2>
        <p className="mt-4 max-w-md text-[16px] leading-relaxed text-white/80 md:text-[17px]">
          Tell us what you have in mind. Within 24 hours, the person who&apos;ll build it will reply with next steps and a rough price.
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <Button href="/contact" variant="light" size="lg" arrow>
            Start a project
          </Button>
          <a
            href={waLink("Hi Tech2Buddy! I have a project idea.")}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-14 items-center rounded-full px-6 text-[16px] font-medium text-white ring-1 ring-white/40 transition-colors hover:bg-white/10"
          >
            WhatsApp us
          </a>
        </div>
      </div>
    </section>
  );
}
