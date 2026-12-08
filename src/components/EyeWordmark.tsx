"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion, useSpring } from "motion/react";
import { RevealLines, FadeUp } from "./Reveal";
import Mark from "./Mark";

/**
 * "Tech2Buddy" with the dd drawn as owl eyes.
 * Each eye is a glyph built on Bricolage Grotesque's own "d" metrics (per 1000 units/em):
 * advance 561, x-height 531 (547 with overshoot), ascender 703, so it sits in the word like a real letter.
 */

export type Style = {
  ring: string; // eye ring colour
  stem: string; // ascender colour
  pupil: string;
  white: string;
  stem_to: "baseline" | "centre"; // full d stem, or one that stops at the eye's centre
  beak?: boolean;
  noStem?: boolean; // for the "why stems matter" demo
};

const ADV = 640; // a touch wider than Bricolage's d so the stem stands clear of the eye
const ASC = 703;
const STEM = 104; // matches Bricolage semibold stem weight
const STEM_X = ADV - 30 - STEM;
const R = 270; // outer radius of the ring: fills the x-height
const CX = STEM_X + 24 - R; // the ring just tucks into the stem, like a d's bowl
const CY = -266; // optical centre of the x-height
const RING = 92;
const KERN = "-0.02em"; // pulls the next eye in until it touches this stem: the glasses' bridge
const INNER = R - RING;
const PUPIL = 96;

function useGaze(ref: React.RefObject<SVGSVGElement | null>, still: boolean) {
  const x = useSpring(48, { stiffness: 260, damping: 26 });
  const y = useSpring(-32, { stiffness: 260, damping: 26 });
  useEffect(() => {
    if (still) return;
    const max = INNER - PUPIL - 14;
    const on = (e: PointerEvent) => {
      const r = ref.current?.getBoundingClientRect();
      if (!r) return;
      const dx = e.clientX - (r.left + (CX / ADV) * r.width);
      const dy = e.clientY - (r.top + ((ASC + CY) / (ASC + 16)) * r.height);
      const d = Math.hypot(dx, dy) || 1;
      const k = Math.min(1, d / Math.max(140, r.width * 4));
      x.set((dx / d) * max * k);
      y.set((dy / d) * max * k);
    };
    window.addEventListener("pointermove", on, { passive: true });
    return () => window.removeEventListener("pointermove", on);
  }, [ref, still, x, y]);
  return { x, y };
}

export function EyeD({ s, blink }: { s: Style; blink: number }) {
  const ref = useRef<SVGSVGElement>(null);
  const reduce = useReducedMotion();
  const { x, y } = useGaze(ref, !!reduce);
  const stemTop = -ASC;
  const stemBottom = s.stem_to === "baseline" ? 0 : CY;
  return (
    <svg
      ref={ref}
      viewBox={`0 ${-ASC} ${ADV} ${ASC + 16}`}
      aria-hidden
      style={{ width: `${ADV / 1000}em`, height: `${(ASC + 16) / 1000}em`, verticalAlign: "-0.016em", marginRight: KERN, overflow: "visible" }}
    >
      <circle cx={CX} cy={CY} r={R - RING / 2} fill={s.white} stroke={s.ring} strokeWidth={RING} />
      {!s.noStem && <rect x={STEM_X} y={stemTop} width={STEM} height={stemBottom - stemTop} rx={s.stem_to === "centre" ? STEM / 2 : 0} fill={s.stem} />}
      <motion.g style={{ x, y }}>
        <motion.circle
          cx={CX}
          cy={CY}
          r={PUPIL}
          fill={s.pupil}
          key={blink}
          initial={blink ? { scaleY: 1 } : false}
          animate={blink ? { scaleY: [1, 0.08, 1] } : undefined}
          transition={{ duration: 0.28 }}
          style={{ transformBox: "fill-box", transformOrigin: "center" }}
        />
      </motion.g>
    </svg>
  );
}

export function EyeWordmark({ s, className = "", tracking = "-0.045em", onClick, navMark = false, size }: { s: Style; className?: string; tracking?: string; onClick?: () => void; navMark?: boolean; size?: number }) {
  const [blink, setBlink] = useState(0);
  return (
    <span
      onClick={() => {
        setBlink((n) => n + 1);
        onClick?.();
      }}
      className={`relative inline-flex cursor-pointer select-none items-baseline whitespace-nowrap font-display font-semibold leading-none ${className}`}
      style={{ letterSpacing: tracking, fontSize: size }}
      role="img"
      aria-label="Tech2Buddy"
    >
      <span aria-hidden>
        Tech<span className="opacity-25">2</span>Bu
      </span>
      <span className="relative inline-flex items-baseline" {...(navMark ? { "data-nav-mark": "" } : {})}>
      <EyeD s={s} blink={blink} />
      <span className="relative inline-flex">
        <EyeD s={s} blink={blink} />
        {s.beak && (
          <svg viewBox="0 0 100 80" aria-hidden className="absolute" style={{ width: "0.17em", left: "-0.147em", bottom: "-0.15em" }}>
            <path d="M8 4H92L50 76Z" fill="#F5A524" />
          </svg>
        )}
      </span>
      </span>
      <span aria-hidden>y</span>
    </span>
  );
}

const INK = "#1d1d1f";
const BLUE = "#2f5bff";

/** The chosen wordmark: blue eye-rings, stems in ink like the rest of the letters. */
export const wordmark: Style = { ring: BLUE, stem: INK, pupil: INK, white: "#fff", stem_to: "baseline" };
export const wordmarkOnDark: Style = { ring: BLUE, stem: "#fff", pupil: "#fff", white: INK, stem_to: "baseline" };

/**
 * The everyday logo: the owl-eye wordmark at a given text size (keep it 20px or more).
 * `nav` marks its eyes as the landing spot for the first-visit intro.
 */
export function Lockup({ size = 26, tone = "color", nav = false, className = "" }: { size?: number; tone?: "color" | "white"; nav?: boolean; className?: string }) {
  return (
    <EyeWordmark
      s={tone === "white" ? wordmarkOnDark : wordmark}
      navMark={nav}
      tracking="-0.04em"
      size={size}
      className={`${tone === "white" ? "text-white" : "text-ink"} ${className}`}
    />
  );
}

const files = [
  { name: "Colour", file: "tech2buddy-wordmark.svg", bg: "bg-white", dark: false },
  { name: "On dark", file: "tech2buddy-wordmark-white.svg", bg: "bg-ink", dark: true },
  { name: "One colour", file: "tech2buddy-wordmark-mono.svg", bg: "bg-amber", dark: false },
];

export function WordmarkSection() {
  return (
    <section id="wordmark" className="mx-auto max-w-[1280px] scroll-mt-28 px-5 pt-28 md:px-8 md:pt-36">
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div>
          <p className="eyebrow">The wordmark</p>
          <h2 className="h-section mt-4">
            <RevealLines lines={["The dd", <span key="2" className="text-muted">are watching.</span>]} />
          </h2>
        </div>
        <p className="max-w-sm text-muted">
          Buddy&apos;s eyes are the dd in the name: blue rings on ink stems, so the word reads first and the owl is the surprise. Move your cursor. Click it to blink.
        </p>
      </div>

      <FadeUp className="mt-12">
        <div className="panel grid min-h-[300px] place-items-center overflow-hidden px-6 py-16 md:min-h-[380px]">
          <EyeWordmark s={wordmark} className="text-[14vw] text-ink lg:text-[11rem]" />
        </div>
      </FadeUp>

      {/* Usage rules */}
      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <div className="card p-7">
          <p className="text-[13px] font-semibold text-blue">Big</p>
          <p className="mt-1 text-lg font-semibold tracking-tight">Let it watch</p>
          <div className="mt-6 flex h-20 items-center">
            <EyeWordmark s={wordmark} className="text-[44px] text-ink" />
          </div>
          <p className="mt-4 text-[14px] leading-relaxed text-muted">Footer, signage, shopfront, slides, merch. At size the eyes track the viewer, so give it room.</p>
        </div>
        <div className="card p-7">
          <p className="text-[13px] font-semibold text-blue">Everyday, 20px and up</p>
          <p className="mt-1 text-lg font-semibold tracking-tight">The same wordmark, smaller</p>
          <div className="mt-6 flex h-20 items-center">
            <div className="flex flex-col gap-2">
              <Lockup size={26} />
              <Lockup size={20} />
            </div>
          </div>
          <p className="mt-4 text-[14px] leading-relaxed text-muted">Navigation, invoices, quotes, email signatures. Never below 20px: smaller than that the eyes turn into smudges.</p>
        </div>
        <div className="card p-7">
          <p className="text-[13px] font-semibold text-blue">Square or tiny</p>
          <p className="mt-1 text-lg font-semibold tracking-tight">The mark alone</p>
          <div className="mt-6 flex h-20 items-center gap-4">
            <Mark size={56} />
            <span className="grid h-14 w-14 place-items-center rounded-[16px] bg-blue">
              <Mark size={38} tone="onBlue" track={false} />
            </span>
          </div>
          <p className="mt-4 text-[14px] leading-relaxed text-muted">Favicon, app icon, WhatsApp and social profile pictures. Never next to the wordmark: one pair of eyes at a time.</p>
        </div>
      </div>

      {/* Downloads */}
      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        {files.map((f) => (
          <a key={f.file} href={`/brand/${f.file}`} download className="group overflow-hidden rounded-[28px] bg-surface transition-transform duration-500 hover:-translate-y-1">
            <div className={`grid h-32 place-items-center px-8 ${f.bg}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/brand/${f.file}`} alt={`Tech2Buddy wordmark, ${f.name.toLowerCase()}`} className="max-h-12 w-full object-contain" />
            </div>
            <div className="flex items-center justify-between px-5 py-4 text-[14px]">
              <span className="font-medium">{f.name}</span>
              <span className="text-muted transition-colors group-hover:text-blue">SVG ↓</span>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}
