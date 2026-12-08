"use client";

import { useEffect, useRef } from "react";
import { animate, motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";

export type Tone = "color" | "white" | "onBlue" | "mono";

const tones: Record<Tone, { ring: string; eye: string; pupil: string; beak: string }> = {
  color: { ring: "#2F5BFF", eye: "#FFFFFF", pupil: "#1D1D1F", beak: "#F5A524" },
  white: { ring: "#FFFFFF", eye: "transparent", pupil: "#FFFFFF", beak: "#F5A524" },
  onBlue: { ring: "#FFFFFF", eye: "transparent", pupil: "#FFFFFF", beak: "#FFFFFF" },
  mono: { ring: "currentColor", eye: "transparent", pupil: "currentColor", beak: "currentColor" },
};

/** The mark's geometry (64 x 64). Shared with the static SVG exports. */
export const geo = {
  eyes: [
    { cx: 20, cy: 30 },
    { cx: 44, cy: 30 },
  ],
  r: 12.5,
  stroke: 6.5,
  pupilR: 5.2,
  rest: { x: 3, y: -2 }, // the default curious side-glance
  tufts: ["M9 14L13.6 18.2", "M55 14L50.4 18.2"],
  beak: "M28.8 46H35.2L32 51Z",
};

/**
 * Tech2Buddy "Specs": two eye-rings that read as an owl and a pair of glasses.
 * Alive by default: pupils follow the pointer, it blinks now and then, winks on hover,
 * and can draw itself in.
 */
export default function Mark({
  size = 40,
  tone = "color",
  track = true,
  blink = true,
  draw = false,
  drawDelay = 0,
  className = "",
  title = "Tech2Buddy",
  lookRef,
}: {
  size?: number | string;
  tone?: Tone;
  track?: boolean;
  blink?: boolean;
  draw?: boolean;
  drawDelay?: number;
  className?: string;
  title?: string;
  /** optional: drive the gaze from outside (-1..1) */
  lookRef?: React.RefObject<{ look: (x: number, y: number) => void; blink: () => void } | null>;
}) {
  const reduce = useReducedMotion();
  const alive = !reduce;
  const c = tones[tone];
  const ref = useRef<SVGSVGElement>(null);
  const tx = useMotionValue(geo.rest.x / 3.4);
  const ty = useMotionValue(geo.rest.y / 3);
  const lx = useSpring(tx, { stiffness: 300, damping: 22 });
  const ly = useSpring(ty, { stiffness: 300, damping: 22 });
  const px = useTransform(lx, (v) => v * 3.4);
  const py = useTransform(ly, (v) => v * 3);
  const lidL = useMotionValue(1);
  const lidR = useMotionValue(1);

  const doBlink = (which: "both" | "left" | "right" = "both") => {
    const opts = { duration: 0.24, times: [0, 0.45, 1], ease: "easeInOut" as const };
    if (which !== "right") animate(lidL, [1, 0.08, 1], opts);
    if (which !== "left") animate(lidR, [1, 0.08, 1], opts);
  };

  // external control (used by the intro)
  useEffect(() => {
    if (!lookRef) return;
    lookRef.current = {
      look: (x, y) => {
        tx.set(x);
        ty.set(y);
      },
      blink: () => doBlink(),
    };
  });

  // pupils follow the pointer anywhere on the page
  useEffect(() => {
    if (!track || !alive) return;
    let last = 0;
    const onMove = (e: PointerEvent) => {
      last = performance.now();
      const r = ref.current?.getBoundingClientRect();
      if (!r) return;
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height * 0.47);
      const d = Math.hypot(dx, dy) || 1;
      const k = Math.min(1, d / Math.max(120, r.width * 3));
      tx.set((dx / d) * k);
      ty.set((dy / d) * k);
    };
    let t = 0;
    const idle = () => {
      if (performance.now() - last > 3000) {
        tx.set(geo.rest.x / 3.4);
        ty.set(geo.rest.y / 3);
      }
      t = window.setTimeout(idle, 1500);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    t = window.setTimeout(idle, 1500);
    return () => {
      window.removeEventListener("pointermove", onMove);
      clearTimeout(t);
    };
  }, [track, alive, tx, ty]);

  // a natural blink every few seconds
  useEffect(() => {
    if (!blink || !alive) return;
    let t = 0;
    const loop = () => {
      doBlink(Math.random() < 0.12 ? "right" : "both");
      t = window.setTimeout(loop, 3000 + Math.random() * 4500);
    };
    t = window.setTimeout(loop, 1800 + Math.random() * 2500);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [blink, alive]);

  const d = (i: number) => (draw && alive ? { delay: drawDelay + i } : undefined);
  const ease = [0.65, 0, 0.35, 1] as const;

  return (
    <motion.svg
      ref={ref}
      viewBox="0 0 64 64"
      width={size}
      height={size}
      className={className}
      role="img"
      aria-label={title}
      onPointerEnter={alive && blink ? () => doBlink("right") : undefined}
      style={{ overflow: "visible" }}
    >
      {geo.tufts.map((p, i) => (
        <motion.path
          key={p}
          d={p}
          stroke={c.ring}
          strokeWidth={geo.stroke}
          strokeLinecap="round"
          fill="none"
          initial={draw && alive ? { pathLength: 0, opacity: 0 } : false}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 0.35, ease, ...d(0.75 + i * 0.06) }}
        />
      ))}
      {/* eye fills first, rings on top: the two rings fuse into one clean bridge */}
      {geo.eyes.map((e, i) => (
        <motion.circle
          key={`f${i}`}
          cx={e.cx}
          cy={e.cy}
          r={geo.r}
          fill={c.eye}
          initial={draw && alive ? { fillOpacity: 0 } : false}
          animate={{ fillOpacity: 1 }}
          transition={{ duration: 0.4, ...d(0.6) }}
        />
      ))}
      {geo.eyes.map((e, i) => (
        <g key={`r${i}`} transform={`rotate(${i ? 90 : -90} ${e.cx} ${e.cy})`}>
          <motion.circle
            cx={e.cx}
            cy={e.cy}
            r={geo.r}
            fill="none"
            stroke={c.ring}
            strokeWidth={geo.stroke}
            strokeLinecap="round"
            initial={draw && alive ? { pathLength: 0 } : false}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.8, ease, ...d(i * 0.12) }}
          />
        </g>
      ))}
      {geo.eyes.map((e, i) => (
        <motion.g key={i} style={{ x: px, y: py }}>
          <motion.circle
            cx={e.cx}
            cy={e.cy}
            r={geo.pupilR}
            fill={c.pupil}
            style={{ scaleY: i ? lidR : lidL, transformBox: "fill-box", originX: 0.5, originY: 0.5 }}
            initial={draw && alive ? { scale: 0 } : false}
            animate={{ scale: 1 }}
            transition={draw && alive ? { type: "spring", stiffness: 500, damping: 14, ...d(0.7 + i * 0.05) } : undefined}
          />
        </motion.g>
      ))}
      <motion.path
        d={geo.beak}
        fill={c.beak}
        stroke={c.beak}
        strokeWidth={2}
        strokeLinejoin="round"
        style={{ transformBox: "fill-box", originX: 0.5, originY: 0 }}
        initial={draw && alive ? { scale: 0 } : false}
        animate={{ scale: 1 }}
        transition={draw && alive ? { type: "spring", stiffness: 600, damping: 15, ...d(0.95) } : undefined}
      />
    </motion.svg>
  );
}
