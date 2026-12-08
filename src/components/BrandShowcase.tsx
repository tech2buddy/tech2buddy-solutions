"use client";

import PageTag from "./PageTag";
import { useRef, useState } from "react";
import { motion, useInView } from "motion/react";
import Mark, { geo, type Tone } from "./Mark";
import { Lockup } from "./EyeWordmark";
import Button from "./Button";
import { RevealLines, FadeUp } from "./Reveal";

export function MarkHero() {
  const [k, setK] = useState(0);
  return (
    <section className="mx-auto grid max-w-[1280px] items-center gap-10 px-5 pt-32 md:px-8 md:pt-40 lg:grid-cols-12">
      <div className="lg:col-span-6">
        <PageTag page="brand" />
        <h1 className="mt-5 text-6xl font-semibold leading-[0.95] tracking-[-0.045em] md:text-8xl">
          <RevealLines onLoad lines={["Meet the mark.", <span key="2" className="text-muted">It&apos;s watching.</span>]} />
        </h1>
        <p className="mt-6 max-w-md text-lg leading-relaxed text-muted md:text-xl">
          Two eye-rings that read as an owl and a pair of glasses at once: the wisdom of Buddy and the precision of an engineer.
          Move your cursor. Tap to redraw.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button href="#downloads" size="lg" arrow>
            Download the logo
          </Button>
          <Button variant="ghost" size="lg" onClick={() => setK((n) => n + 1)}>
            Replay
          </Button>
        </div>
      </div>
      <div className="lg:col-span-6">
        <button
          onClick={() => setK((n) => n + 1)}
          aria-label="Redraw the mark"
          className="group relative mx-auto grid aspect-square w-full max-w-[520px] place-items-center rounded-[48px] bg-surface"
        >
          <span className="absolute inset-0 rounded-full bg-[radial-gradient(closest-side,rgba(47,91,255,.1),rgba(47,91,255,.04)_55%,transparent)] transition-opacity duration-700 group-hover:opacity-80" />
          <Mark key={k} size="62%" draw drawDelay={0.2} />
        </button>
      </div>
    </section>
  );
}

const meaning = [
  { title: "An owl", body: "Buddy's wisdom: the friend who knows the answer and is up late shipping it." },
  { title: "A pair of glasses", body: "The engineer's focus. We read the detail, so you don't have to." },
  { title: "Eyes that follow you", body: "On our site the pupils track your cursor. We're always watching out for you." },
];

export function Meaning() {
  return (
    <section className="mx-auto max-w-[1280px] px-5 pt-28 md:px-8">
      <div className="grid gap-4 md:grid-cols-3">
        {meaning.map((m, i) => (
          <FadeUp key={m.title} delay={i * 0.08}>
            <div className="panel h-full p-7">
              <p className="font-mono text-[13px] text-muted">0{i + 1}</p>
              <h3 className="mt-6 text-2xl font-semibold tracking-[-0.03em]">{m.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-muted">{m.body}</p>
            </div>
          </FadeUp>
        ))}
      </div>
    </section>
  );
}

/** The mark drawn over its construction grid, guides animating in when scrolled into view. */
export function Construction() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-120px" });
  const g = (i: number) => ({ initial: { pathLength: 0, opacity: 0 }, animate: inView ? { pathLength: 1, opacity: 1 } : {}, transition: { duration: 1, delay: 0.1 * i, ease: [0.65, 0, 0.35, 1] as const } });
  const guide = { stroke: "#2F5BFF", strokeWidth: 0.18, fill: "none", strokeDasharray: "0.8 0.8" };
  return (
    <section className="mx-auto max-w-[1280px] px-5 pt-28 md:px-8 md:pt-36">
      <div className="grid items-center gap-10 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <p className="eyebrow">Construction</p>
          <h2 className="h-section mt-4">
            <RevealLines lines={["Pure geometry.", <span key="2" className="text-muted">Nothing extra.</span>]} />
          </h2>
          <ul className="mt-8 space-y-3 text-[15px] text-muted">
            <li><span className="font-medium text-ink">Two circles,</span> radius 12.5 on a 64-unit grid, 24 units apart, fused into one bridge.</li>
            <li><span className="font-medium text-ink">One stroke weight,</span> 6.5 units, for the rings and ear tufts.</li>
            <li><span className="font-medium text-ink">Pupils at rest</span> glance up and to the right: curious, optimistic, forward.</li>
            <li><span className="font-medium text-ink">One amber beak.</span> The only warm note, used sparingly.</li>
          </ul>
        </div>
        <div ref={ref} className="relative aspect-square rounded-[40px] bg-surface p-[8%] lg:col-span-7">
          <svg viewBox="-4 -4 72 72" className="absolute inset-[8%] h-[84%] w-[84%] overflow-visible">
            {Array.from({ length: 9 }, (_, i) => i * 8).map((v, i) => (
              <g key={v} opacity={0.35}>
                <motion.path d={`M${v} 0V64`} {...guide} {...g(i * 0.3)} />
                <motion.path d={`M0 ${v}H64`} {...guide} {...g(i * 0.3)} />
              </g>
            ))}
            {geo.eyes.map((e, i) => (
              <g key={i}>
                <motion.circle cx={e.cx} cy={e.cy} r={geo.r + geo.stroke / 2} {...guide} {...g(3 + i)} />
                <motion.circle cx={e.cx} cy={e.cy} r={geo.r - geo.stroke / 2} {...guide} {...g(3.5 + i)} />
                <motion.path d={`M${e.cx} 2V60`} {...guide} strokeDasharray="none" strokeWidth={0.15} {...g(4 + i)} />
              </g>
            ))}
            <motion.path d="M2 30H62" {...guide} strokeDasharray="none" strokeWidth={0.15} {...g(5)} />
            {inView && (
              <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }}>
                <text x="20" y="-0.8" fontSize="2.2" fill="#2F5BFF" textAnchor="middle" fontFamily="var(--font-geist-mono)">r 12.5</text>
                <text x="32" y="65.6" fontSize="2.2" fill="#2F5BFF" textAnchor="middle" fontFamily="var(--font-geist-mono)">64 × 64</text>
                <text x="63.5" y="29" fontSize="2.2" fill="#2F5BFF" textAnchor="end" fontFamily="var(--font-geist-mono)">stroke 6.5</text>
              </motion.g>
            )}
          </svg>
          {/* the live mark sits exactly on the 64-unit grid (the guide viewBox has 4 units of margin) */}
          <div className="absolute inset-[8%]">
            <div className="absolute" style={{ left: `${(4 / 72) * 100}%`, top: `${(4 / 72) * 100}%`, width: `${(64 / 72) * 100}%`, height: `${(64 / 72) * 100}%` }}>
              <Mark size="100%" track={false} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Tile({ children, className = "", span = "", label }: { children: React.ReactNode; className?: string; span?: string; label: string }) {
  return (
    <FadeUp className={`h-full ${span}`}>
      <figure className="flex h-full flex-col">
        <div className={`group grid flex-1 place-items-center overflow-hidden rounded-[28px] p-8 transition-transform duration-700 ease-[cubic-bezier(.34,1.56,.64,1)] hover:scale-[0.985] ${className}`}>{children}</div>
        <figcaption className="mt-3 px-1 text-[14px] text-muted">{label}</figcaption>
      </figure>
    </FadeUp>
  );
}

/** The mark on the things a brand actually lives on. */
export function InUse() {
  return (
    <section className="mx-auto max-w-[1280px] px-5 pt-28 md:px-8 md:pt-36">
      <p className="eyebrow">In the wild</p>
      <h2 className="h-section mt-4">
        <RevealLines lines={["Fits anywhere.", <span key="2" className="text-muted">From 16 pixels to a billboard.</span>]} />
      </h2>

      <div className="mt-14 grid auto-rows-[300px] gap-4 md:grid-cols-6">
        <Tile label="App icon" className="bg-surface" span="md:col-span-2">
          <div className="flex items-end gap-5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/tech2buddy-app-icon-512.png" alt="Tech2Buddy app icon" className="h-28 w-28 rounded-[26px] shadow-[0_20px_40px_-18px_rgba(47,91,255,.7)] transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-105" />
            <div className="grid h-20 w-20 place-items-center rounded-[19px] bg-ink">
              <Mark size={52} tone="white" />
            </div>
          </div>
        </Tile>

        <Tile label="Browser tab" className="bg-surface" span="md:col-span-4">
          <div className="w-full max-w-[460px] overflow-hidden rounded-2xl bg-white shadow-[0_0_0_1px_rgba(0,0,0,.06),0_30px_60px_-30px_rgba(0,0,0,.35)]">
            <div className="flex items-center gap-2 bg-[#ececee] px-3 pt-2.5">
              <span className="h-3 w-3 rounded-full bg-[#ff5f57]" />
              <span className="h-3 w-3 rounded-full bg-[#febc2e]" />
              <span className="h-3 w-3 rounded-full bg-[#28c840]" />
              <span className="ml-3 flex items-center gap-2 rounded-t-xl bg-white px-3 py-2 text-[13px]">
                <Mark size={16} track={false} blink={false} />
                Tech2Buddy
              </span>
            </div>
            <div className="flex items-center gap-2 border-b border-line px-4 py-2.5 text-[13px] text-muted">tech2buddy.co.za</div>
            <div className="space-y-2 p-5">
              <div className="h-3 w-2/3 rounded bg-surface" />
              <div className="h-3 w-1/2 rounded bg-surface" />
            </div>
          </div>
        </Tile>

        <Tile label="Business card" className="bg-[#e9eaee]" span="md:col-span-3">
          <div className="relative h-[170px] w-[290px]">
            <div className="absolute inset-0 -rotate-6 translate-x-[-14%] translate-y-[6%] rounded-xl bg-blue shadow-xl transition-transform duration-700 group-hover:-rotate-12 group-hover:translate-x-[-20%]">
              <div className="grid h-full place-items-center">
                <Mark size={70} tone="onBlue" />
              </div>
            </div>
            <div className="absolute inset-0 rotate-3 translate-x-[12%] rounded-xl bg-white p-5 shadow-xl transition-transform duration-700 group-hover:rotate-6">
              <Lockup size={20} />
              <p className="font-display mt-6 text-[15px] font-semibold tracking-tight">Your Name</p>
              <p className="text-[11px] text-muted">Founder · Engineer</p>
              <p className="mt-3 text-[10px] text-muted">hello@tech2buddy.co.za</p>
            </div>
          </div>
        </Tile>

        <Tile label="Merch: hoodie chest print" className="bg-ink" span="md:col-span-3">
          <div className="relative grid h-[220px] w-[220px] place-items-center rounded-[44%_44%_30%_30%] bg-[#24345f] shadow-[inset_0_-30px_60px_rgba(0,0,0,.35)]">
            <span className="absolute top-3 h-10 w-24 rounded-b-full bg-[#1b284b]" />
            <div className="mt-6 flex flex-col items-center gap-2">
              <Mark size={58} tone="white" />
              <span className="font-display text-[13px] font-semibold tracking-tight text-white/90">Tech2Buddy</span>
            </div>
          </div>
        </Tile>

        <Tile label="Sticker" className="bg-[#fff6e6]" span="md:col-span-2">
          <div className="grid h-40 w-40 rotate-[-8deg] place-items-center rounded-full bg-white shadow-[0_0_0_6px_#fff,0_14px_30px_-12px_rgba(0,0,0,.3)] transition-transform duration-500 group-hover:rotate-[8deg]">
            <div className="flex flex-col items-center">
              <Mark size={70} />
              <span className="font-display -mt-1 text-[12px] font-semibold tracking-tight">hoot hoot</span>
            </div>
          </div>
        </Tile>

        <Tile label="Invoice and tender documents" className="bg-surface" span="md:col-span-4">
          <div className="w-full max-w-[460px] rounded-xl bg-white p-6 shadow-[0_0_0_1px_rgba(0,0,0,.06),0_24px_50px_-30px_rgba(0,0,0,.35)]">
            <div className="flex items-start justify-between">
              <Lockup size={22} />
              <div className="text-right">
                <p className="font-display text-xl font-semibold tracking-tight">Invoice</p>
                <p className="font-mono text-[11px] text-muted">INV-2027-0042</p>
              </div>
            </div>
            <div className="mt-6 space-y-2 border-t border-line pt-4">
              {[["Website design and build", "R 48 000"], ["Care plan, 3 months", "R 7 500"]].map(([a, b]) => (
                <div key={a} className="flex justify-between text-[12px]">
                  <span className="text-muted">{a}</span>
                  <span className="font-mono">{b}</span>
                </div>
              ))}
            </div>
          </div>
        </Tile>
      </div>
    </section>
  );
}

const versions: { tone: Tone; name: string; bg: string; file: string; text: string }[] = [
  { tone: "color", name: "Primary", bg: "#FFFFFF", file: "/brand/tech2buddy-mark.svg", text: "#1D1D1F" },
  { tone: "white", name: "Reversed", bg: "#1D1D1F", file: "/brand/tech2buddy-mark-white.svg", text: "#FFFFFF" },
  { tone: "onBlue", name: "On Buddy Blue", bg: "#2F5BFF", file: "/brand/tech2buddy-app-icon.svg", text: "#FFFFFF" },
  { tone: "mono", name: "One colour", bg: "#F5F5F7", file: "/brand/tech2buddy-mark-black.svg", text: "#1D1D1F" },
];

export function Versions() {
  return (
    <section id="downloads" className="mx-auto max-w-[1280px] scroll-mt-28 px-5 pt-28 md:px-8 md:pt-36">
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div>
          <p className="eyebrow">Versions and downloads</p>
          <h2 className="h-section mt-4">
            <RevealLines lines={["One mark.", <span key="2" className="text-muted">Four ways to wear it.</span>]} />
          </h2>
        </div>
        <Button href="/brand/tech2buddy-app-icon-512.png" variant="ghost" arrow>
          App icon PNG
        </Button>
      </div>
      <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {versions.map((v) => (
          <FadeUp key={v.name}>
            <div className="flex aspect-[4/5] flex-col rounded-[28px] p-6 ring-1 ring-line" style={{ background: v.bg, color: v.text }}>
              <div className="grid flex-1 place-items-center">
                <Mark size={110} tone={v.tone} />
              </div>
              <div className="flex items-end justify-between">
                <p className="font-display text-lg font-semibold tracking-tight">{v.name}</p>
                <a href={v.file} download className="inline-flex min-h-10 items-center rounded-full px-3.5 py-1.5 text-[13px] font-medium ring-1 ring-current/20 transition hover:bg-current/10">
                  SVG ↓
                </a>
              </div>
            </div>
          </FadeUp>
        ))}
      </div>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <div className="panel grid h-40 place-items-center bg-white ring-1 ring-line">
          <Lockup size={44} />
        </div>
        <div className="grid h-40 place-items-center rounded-[32px] bg-ink text-white">
          <Lockup size={44} tone="white" />
        </div>
      </div>
      <p className="mt-6 max-w-2xl text-[14px] text-muted">
        Give the mark clear space of at least one eye-ring on every side. Never stretch it, recolour the rings outside these four versions,
        add effects, or set it below 16 px.
      </p>
    </section>
  );
}
