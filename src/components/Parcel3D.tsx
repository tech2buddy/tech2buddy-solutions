"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import Mark from "./Mark";

/**
 * A real 3D (CSS 3D) Tech2Buddy parcel for the thank-you page.
 * It drops in, three items fall inside, the flaps fold shut, tape runs over the top,
 * a PAID stamp lands and confetti pops. Then it floats, and you can drag it to spin it.
 */

const W = 190; // width (x)
const H = 128; // height (y)
const D = 190; // depth (z)

const c = {
  front: "linear-gradient(180deg,#e2ad72,#d39a5c)",
  side: "linear-gradient(180deg,#c98f52,#b67c42)",
  back: "#c48a4e",
  top: "linear-gradient(90deg,#e6b47c,#dba466)",
  inside: "#9c6a38",
  floor: "#8a5c2f",
  tape: "linear-gradient(90deg,#2f5bff,#4d74ff 50%,#2f5bff)",
};

// steps: 0 drop · 1 items in · 2 inner flaps shut · 3 outer flaps shut · 4 tape on top · 5 tape down the front · 6 stamped
const timeline = [0, 650, 1650, 1950, 2450, 2750, 3150];
const FINAL = timeline.length - 1;

const rand = (i: number, k: number) => {
  const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
  return x - Math.floor(x);
};
const confetti = Array.from({ length: 34 }, (_, i) => ({
  x: (rand(i, 1) - 0.5) * 420,
  y: -120 - rand(i, 2) * 200,
  fall: 140 + rand(i, 3) * 160,
  r: (rand(i, 4) - 0.5) * 720,
  w: 6 + rand(i, 5) * 6,
  round: rand(i, 6) > 0.6,
  color: ["#2f5bff", "#f5a524", "#10b981", "#ffffff", "#1d1d1f", "#7c9bff"][i % 6],
  delay: rand(i, 7) * 0.15,
}));

function Face({ w, h, t, bg, className = "", children }: { w: number; h: number; t: string; bg: string; className?: string; children?: React.ReactNode }) {
  return (
    <div className={`absolute [backface-visibility:hidden] ${className}`} style={{ width: w, height: h, left: -w / 2, top: -h / 2, transform: t, background: bg }}>
      {children}
    </div>
  );
}

/** A flap on a hinge: `hinge` places and turns the hinge line, the flap folds about it. */
function Flap({ hinge, w, h, shut, delay }: { hinge: string; w: number; h: number; shut: boolean; delay?: number }) {
  return (
    <div className="absolute [transform-style:preserve-3d]" style={{ transform: hinge }}>
      <motion.div
        className="absolute [transform-style:preserve-3d]"
        style={{ width: w, height: h, left: -w / 2, top: -h, transformOrigin: "50% 100%" }}
        initial={false}
        animate={{ rotateX: shut ? 90 : -32 }}
        transition={{ type: "spring", stiffness: 140, damping: 14, delay }}
      >
        <div className="absolute inset-0 rounded-t-[3px] [backface-visibility:hidden]" style={{ background: c.top }} />
        <div className="absolute inset-0 rounded-t-[3px] [backface-visibility:hidden]" style={{ background: c.inside, transform: "rotateY(180deg)" }} />
      </motion.div>
    </div>
  );
}

function Item({ x, z, delay, show, children }: { x: number; z: number; delay: number; show: boolean; children: React.ReactNode }) {
  return (
    <motion.div
      className="absolute"
      style={{ x, z, left: 0, top: 0 }}
      initial={{ y: -H / 2 - 320, opacity: 0 }}
      animate={show ? { y: H / 2 - 4, opacity: 1 } : { y: -H / 2 - 320, opacity: 0 }}
      transition={{ type: "spring", stiffness: 160, damping: 17, delay }}
    >
      <div className="-translate-x-1/2 -translate-y-full">{children}</div>
    </motion.div>
  );
}

export default function Parcel3D({ to, id }: { to?: string; id?: string }) {
  const reduce = useReducedMotion();
  const [step, setStep] = useState(0);

  useEffect(() => {
    const timers = reduce ? [setTimeout(() => setStep(FINAL), 0)] : timeline.map((ms, i) => setTimeout(() => setStep(i), ms + 150));
    return () => timers.forEach(clearTimeout);
  }, [reduce]);

  // drag to spin; it springs back to its resting angle when you let go
  const spin = useMotionValue(0);
  const rotateY = useSpring(spin, { stiffness: 90, damping: 14 });
  const start = useRef<{ x: number; v: number } | null>(null);
  const down = (e: React.PointerEvent) => {
    (e.target as Element).setPointerCapture?.(e.pointerId);
    start.current = { x: e.clientX, v: spin.get() };
  };
  const move = (e: React.PointerEvent) => {
    if (start.current) spin.set(start.current.v + (e.clientX - start.current.x) * 0.6);
  };
  const up = () => {
    start.current = null;
    spin.set(0);
  };

  const idle = step >= FINAL && !reduce;
  const label = (to || "You").toUpperCase();

  return (
    <div className="relative mx-auto h-[360px] w-full max-w-[460px] select-none sm:h-[400px] lg:h-[500px] lg:max-w-[540px]">
      <div className="absolute inset-0 lg:-top-6 lg:scale-[1.28]">
      {/* backdrop: glow and slow orbit rings, like the eyes in the logo */}
      <div aria-hidden className="absolute inset-0 grid place-items-center">
        <div className="absolute h-[300px] w-[300px] rounded-full bg-[radial-gradient(circle,rgba(47,91,255,.22),rgba(47,91,255,0)_68%)] sm:h-[360px] sm:w-[360px]" />
        <motion.div
          className="absolute h-[290px] w-[290px] rounded-full border border-dashed border-blue/25 sm:h-[340px] sm:w-[340px]"
          animate={reduce ? undefined : { rotate: 360 }}
          transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
        >
          <span className="absolute -top-1 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-blue" />
          <span className="absolute -bottom-1 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-amber" />
        </motion.div>
        <div className="absolute h-[210px] w-[210px] rounded-full border border-blue/10 sm:h-[250px] sm:w-[250px]" />
      </div>

      {/* pedestal and shadow */}
      <div aria-hidden className="absolute bottom-[34px] left-1/2 h-[46px] w-[300px] -translate-x-1/2 rounded-[50%] bg-[radial-gradient(closest-side,rgba(255,255,255,.9),rgba(235,238,245,.6)_70%,rgba(235,238,245,0))] sm:bottom-[44px]" />
      <motion.div
        aria-hidden
        className="absolute bottom-[48px] left-1/2 h-[26px] w-[230px] -translate-x-1/2 rounded-[50%] bg-[radial-gradient(closest-side,rgba(20,24,60,.32),rgba(20,24,60,0))] sm:bottom-[58px]"
        initial={{ opacity: 0, scale: 0.4 }}
        animate={idle ? { opacity: [0.9, 0.6, 0.9], scale: [1, 0.86, 1] } : { opacity: 0.9, scale: 1 }}
        transition={idle ? { duration: 4, repeat: Infinity, ease: "easeInOut" } : { delay: 0.35, duration: 0.4 }}
      />

      {/* confetti */}
      {step >= FINAL && !reduce && (
        <div aria-hidden className="pointer-events-none absolute left-1/2 top-[46%] z-10">
          {confetti.map((p, i) => (
            <motion.span
              key={i}
              className={`absolute block ${p.round ? "rounded-full" : "rounded-[2px]"}`}
              style={{ width: p.w, height: p.round ? p.w : p.w * 0.45, background: p.color, boxShadow: p.color === "#ffffff" ? "0 0 0 1px rgba(0,0,0,.08)" : undefined }}
              initial={{ x: 0, y: 0, opacity: 1, rotate: 0, scale: 0.4 }}
              animate={{ x: p.x, y: [0, p.y, p.y + p.fall], opacity: [1, 1, 0], rotate: p.r, scale: 1 }}
              transition={{ duration: 1.9, delay: p.delay, ease: [0.2, 0.7, 0.4, 1] }}
            />
          ))}
        </div>
      )}

      {/* the 3D scene */}
      <div
        className="absolute inset-0 cursor-grab touch-pan-y [perspective:1100px] active:cursor-grabbing"
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        aria-label="Your Tech2Buddy parcel. Drag to spin it."
        role="img"
      >
        <motion.div
          className="absolute left-1/2 top-[54%] [transform-style:preserve-3d] sm:top-[53%]"
          initial={reduce ? false : { y: -380 }}
          animate={idle ? { y: [0, -14, 0] } : { y: 0 }}
          transition={idle ? { duration: 4, repeat: Infinity, ease: "easeInOut" } : { type: "spring", stiffness: 120, damping: 11 }}
        >
          {/* a little shake when the stamp lands */}
          <motion.div
            className="[transform-style:preserve-3d]"
            animate={step >= FINAL && !reduce ? { rotateZ: [0, -2.5, 2, -1, 0], scale: [1, 0.97, 1.02, 1] } : undefined}
            transition={{ duration: 0.5 }}
          >
            <motion.div className="[transform-style:preserve-3d]" style={{ rotateX: -20, rotateY }}>
              <motion.div
                className="[transform-style:preserve-3d]"
                animate={idle ? { rotateY: [-30, -42, -30, -20, -30] } : { rotateY: -30 }}
                transition={idle ? { duration: 9, repeat: Infinity, ease: "easeInOut" } : { duration: 0.6 }}
              >
                {/* inside walls */}
                <Face w={W} h={D} t={`translateY(${H / 2 - 0.5}px) rotateX(90deg)`} bg={c.floor} />
                <Face w={W} h={H} t={`translateZ(${-D / 2 + 0.5}px)`} bg={c.inside} />
                <Face w={W} h={H} t={`translateZ(${D / 2 - 0.5}px) rotateY(180deg)`} bg={c.inside} />
                <Face w={D} h={H} t={`translateX(${W / 2 - 0.5}px) rotateY(-90deg)`} bg={c.inside} />
                <Face w={D} h={H} t={`translateX(${-W / 2 + 0.5}px) rotateY(90deg)`} bg={c.inside} />

                {/* what's going in */}
                <Item x={-42} z={20} delay={0} show={step >= 1 && step < 4}>
                  <div className="h-[86px] w-[50px] rounded-[12px] bg-[linear-gradient(160deg,#4d74ff,#1f3fd1)] shadow-lg ring-1 ring-white/30">
                    <span className="mx-auto mt-3 block h-1.5 w-5 rounded-full bg-white/70" />
                  </div>
                </Item>
                <Item x={18} z={-20} delay={0.18} show={step >= 1 && step < 4}>
                  <div className="grid h-[46px] w-[58px] place-items-center rounded-[18px] bg-white shadow-lg ring-1 ring-black/10">
                    <span className="h-1 w-6 rounded-full bg-black/15" />
                  </div>
                </Item>
                <Item x={50} z={30} delay={0.34} show={step >= 1 && step < 4}>
                  <div className="h-[52px] w-[52px] rounded-full border-[7px] border-[#1d1d1f] shadow-lg" />
                </Item>

                {/* outside walls */}
                <Face w={W} h={D} t={`translateY(${H / 2}px) rotateX(-90deg)`} bg={c.back} />
                <Face w={W} h={H} t={`translateZ(${-D / 2}px) rotateY(180deg)`} bg={c.back} />
                <Face w={D} h={H} t={`translateX(${-W / 2}px) rotateY(-90deg)`} bg={c.side} />
                <Face w={D} h={H} t={`translateX(${W / 2}px) rotateY(90deg)`} bg={c.side} className="overflow-hidden">
                  {/* side print */}
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 text-[#5b3a17]/70">
                    <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" aria-hidden>
                      <path d="M8 20V9M8 9 4.5 12.5M8 9l3.5 3.5M16 20V9m0 0-3.5 3.5M16 9l3.5 3.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                      <path d="M4 5h16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                    </svg>
                    <span className="text-[8px] font-bold uppercase tracking-[0.25em]">This side up</span>
                  </div>
                </Face>
                <Face w={W} h={H} t={`translateZ(${D / 2}px)`} bg={c.front} className="overflow-hidden">
                  {/* printed logo */}
                  <div className="absolute left-2.5 top-2.5 flex items-center gap-1 text-[#5b3a17]/75">
                    <Mark size={20} tone="mono" track={false} blink={false} />
                    <span className="text-[8px] font-bold uppercase leading-[1.05] tracking-[0.1em]">
                      Tech2
                      <span className="block">Buddy</span>
                    </span>
                  </div>
                  {/* tape down the front */}
                  <motion.div
                    className="absolute left-1/2 top-0 h-[34%] w-[40px] -translate-x-1/2 opacity-95"
                    style={{ background: c.tape, transformOrigin: "50% 0%" }}
                    initial={false}
                    animate={{ scaleY: step >= 5 ? 1 : 0 }}
                    transition={{ duration: 0.35, ease: "easeOut" }}
                  />
                  {/* shipping label */}
                  <div className="absolute bottom-3 right-3 w-[94px] rotate-[-2deg] rounded-[4px] bg-white p-1.5 text-[#1d1d1f] shadow-[0_2px_6px_rgba(0,0,0,.18)]">
                    <p className="text-[6px] font-bold uppercase tracking-[0.18em] text-blue">Priority · T2B</p>
                    <p className="mt-0.5 truncate text-[9px] font-bold uppercase leading-tight">To: {label}</p>
                    <div className="mt-1 h-[14px] w-full bg-[repeating-linear-gradient(90deg,#1d1d1f_0_1px,transparent_1px_3px,#1d1d1f_3px_5px,transparent_5px_6px)]" />
                    <p className="mt-0.5 truncate font-mono text-[6.5px] tracking-[0.08em]">{id || "T2B-ORDER"}</p>
                  </div>
                  {/* the stamp */}
                  <motion.div
                    className="absolute bottom-[18px] left-[14px] rounded-[6px] border-[2.5px] border-[#10b981] px-2 py-0.5 font-mono text-[17px] font-black tracking-[0.18em] text-[#10b981]"
                    initial={false}
                    animate={step >= FINAL ? { opacity: 0.92, scale: 1, rotate: -12 } : { opacity: 0, scale: 2.4, rotate: -4 }}
                    transition={{ type: "spring", stiffness: 420, damping: 18 }}
                  >
                    PAID
                  </motion.div>
                </Face>

                {/* flaps: the short inner pair first, then the long outer pair */}
                <Flap hinge={`translate3d(0px, ${-H / 2 + 1.5}px, ${D / 2}px)`} w={W - 4} h={D / 2 - 2} shut={step >= 2} />
                <Flap hinge={`translate3d(0px, ${-H / 2 + 1.5}px, ${-D / 2}px) rotateY(180deg)`} w={W - 4} h={D / 2 - 2} shut={step >= 2} delay={0.08} />
                <Flap hinge={`translate3d(${-W / 2}px, ${-H / 2}px, 0px) rotateY(-90deg)`} w={D} h={W / 2} shut={step >= 3} />
                <Flap hinge={`translate3d(${W / 2}px, ${-H / 2}px, 0px) rotateY(90deg)`} w={D} h={W / 2} shut={step >= 3} delay={0.14} />

                {/* tape over the top seam */}
                <div className="absolute [transform-style:preserve-3d]" style={{ transform: `translate3d(0px, ${-H / 2 - 1}px, 0px) rotateX(90deg)` }}>
                  <motion.div
                    className="absolute opacity-95"
                    style={{ width: 40, height: D + 2, left: -20, top: -(D + 2) / 2, background: c.tape, transformOrigin: "50% 100%" }}
                    initial={false}
                    animate={{ scaleY: step >= 4 ? 1 : 0 }}
                    transition={{ duration: 0.4, ease: "easeOut" }}
                  >
                    <span className="absolute inset-0 flex items-center justify-center">
                      <span className="-rotate-90 whitespace-nowrap text-[7px] font-bold uppercase tracking-[0.35em] text-white/80">Tech2Buddy · Tech2Buddy</span>
                    </span>
                  </motion.div>
                </div>
              </motion.div>
            </motion.div>
          </motion.div>
        </motion.div>
      </div>

      </div>

      {/* status under the box */}
      <motion.p
        aria-live="polite"
        className="absolute inset-x-0 bottom-0 text-center text-[12px] font-medium text-muted"
        key={step >= FINAL ? "done" : step >= 2 ? "seal" : "pack"}
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
      >
        {step >= FINAL ? "Packed, sealed and paid. Drag the box to spin it." : step >= 2 ? "Sealing it up…" : "Packing your order…"}
      </motion.p>
    </div>
  );
}
