"use client";

/* eslint-disable @next/next/no-img-element -- tiny eye layers, already optimised PNGs */
import Image from "next/image";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  animate,
  motion,
  useAnimationControls,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import { buddy } from "@/lib/brand";
import { eyes as eyeMap, type EyeBox } from "@/lib/eyes";

export type Pose = keyof typeof buddy;
const NO_EYES: EyeBox[] = [];

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

function Eye({ pose, i, box, lookX, lookY, lid }: { pose: Pose; i: number; box: EyeBox; lookX: MotionValue<number>; lookY: MotionValue<number>; lid: MotionValue<number> }) {
  // how far the iris may travel, as a fraction of the eye box
  const travel = Math.max(0.05, 0.5 - box.r) * 1.15;
  const x = useTransform(lookX, (v) => `${v * travel * 100}%`);
  const y = useTransform(lookY, (v) => `${v * travel * 80}%`);
  const ball = `/buddy/eyes/${pose}/e${i}-ball.png`;
  const mask = { WebkitMaskImage: `url(${ball})`, maskImage: `url(${ball})`, WebkitMaskSize: "100% 100%", maskSize: "100% 100%" };
  return (
    <div className="pointer-events-none absolute" style={{ left: `${box.x}%`, top: `${box.y}%`, width: `${box.w}%`, height: `${box.h}%`, ...mask }}>
      <img src={ball} alt="" draggable={false} className="absolute inset-0 h-full w-full" />
      <motion.img src={`/buddy/eyes/${pose}/e${i}-iris.png`} alt="" draggable={false} className="absolute inset-0 h-full w-full" style={{ x, y }} />
      {/* eyelid */}
      <motion.div
        className="absolute inset-x-[-4%] top-0 h-[118%] origin-top"
        style={{
          scaleY: lid,
          background: `linear-gradient(to bottom, color-mix(in srgb, ${box.lid} 78%, #6b4a33), ${box.lid} 72%)`,
          borderRadius: "0 0 50% 50% / 0 0 38% 38%",
          boxShadow: "inset 0 -2px 0 rgba(60,38,25,.75)",
        }}
      />
    </div>
  );
}

/**
 * Buddy, alive: eyes follow the pointer (or glance around when idle), random blinks,
 * gentle breathing, 3D tilt on hover and a squash-and-hop when poked.
 */
export default function Owl({
  pose,
  className = "",
  priority = false,
  sizes = "(max-width: 768px) 80vw, 40vw",
  tilt = true,
  interactive = true,
  cutout = false,
  onPoke,
}: {
  pose: Pose;
  className?: string;
  priority?: boolean;
  sizes?: string;
  tilt?: boolean;
  interactive?: boolean;
  cutout?: boolean; // transparent version (public/buddy/<pose>-cut.png), for coloured backdrops
  onPoke?: () => void;
}) {
  const reduce = useReducedMotion();
  const alive = interactive && !reduce;
  const img = buddy[pose];
  const boxes = eyeMap[pose] ?? NO_EYES;
  const wrap = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState<{ w: number; h: number } | null>(null);

  // tilt
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const ry = useSpring(useTransform(mx, [-1, 1], [-9, 9]), { stiffness: 120, damping: 18 });
  const rx = useSpring(useTransform(my, [-1, 1], [6, -6]), { stiffness: 120, damping: 18 });

  // gaze + lids
  const tx = useMotionValue(0);
  const ty = useMotionValue(0);
  const lookX = useSpring(tx, { stiffness: 220, damping: 20 });
  const lookY = useSpring(ty, { stiffness: 220, damping: 20 });
  const lid = useMotionValue(0);
  const hop = useAnimationControls();

  // size the art box to the rendered image so the eye layers line up (object-contain math)
  useIsoLayoutEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const ratio = img.w / img.h;
    const ro = new ResizeObserver(([e]) => {
      const { width, height } = e.contentRect;
      if (!width || !height) return;
      setFit(width / height > ratio ? { w: height * ratio, h: height } : { w: width, h: width / ratio });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [img.w, img.h]);

  // eyes follow the pointer anywhere on the page; glance around when it goes quiet
  useEffect(() => {
    if (!alive || !boxes.length) return;
    const cx = boxes.reduce((s, b) => s + b.x + b.w / 2, 0) / boxes.length / 100;
    const cy = boxes.reduce((s, b) => s + b.y + b.h / 2, 0) / boxes.length / 100;
    let last = 0;
    const aim = (px: number, py: number) => {
      const r = wrap.current?.getBoundingClientRect();
      if (!r) return;
      const dx = px - (r.left + r.width * cx);
      const dy = py - (r.top + r.height * cy);
      const d = Math.hypot(dx, dy) || 1;
      const k = Math.min(1, d / Math.max(160, r.width * 0.7));
      tx.set((dx / d) * k);
      ty.set((dy / d) * k);
    };
    const onMove = (e: PointerEvent) => {
      last = performance.now();
      aim(e.clientX, e.clientY);
    };
    let t = 0;
    const wander = () => {
      if (performance.now() - last > 2600) {
        const a = Math.random() * Math.PI * 2;
        const k = Math.random() < 0.3 ? 0 : 0.5 + Math.random() * 0.5;
        tx.set(Math.cos(a) * k);
        ty.set(Math.sin(a) * k * 0.7);
      }
      t = window.setTimeout(wander, 1400 + Math.random() * 2200);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    t = window.setTimeout(wander, 1800);
    return () => {
      window.removeEventListener("pointermove", onMove);
      clearTimeout(t);
    };
  }, [alive, boxes, tx, ty]);

  // natural blinking: random gaps, the odd double blink
  useEffect(() => {
    if (!alive || !boxes.length) return;
    let t = 0;
    let dead = false;
    const blink = () => animate(lid, [0, 1, 0], { duration: 0.22, times: [0, 0.4, 1], ease: "easeInOut" });
    const loop = async () => {
      await blink();
      if (!dead && Math.random() < 0.22) {
        await new Promise((r) => setTimeout(r, 90));
        await blink();
      }
      if (!dead) t = window.setTimeout(loop, 2200 + Math.random() * 3800);
    };
    t = window.setTimeout(loop, 900 + Math.random() * 1600);
    return () => {
      dead = true;
      clearTimeout(t);
    };
  }, [alive, boxes.length, lid]);

  const poke = () => {
    onPoke?.();
    if (!alive) return;
    hop.start({
      y: [0, -28, 0, -7, 0],
      scaleY: [1, 1.05, 0.93, 1.02, 1],
      scaleX: [1, 0.96, 1.05, 0.99, 1],
      transition: { duration: 0.75, times: [0, 0.3, 0.55, 0.8, 1], ease: "easeOut" },
    });
    if (boxes.length) animate(lid, [0, 1, 0], { duration: 0.3, times: [0, 0.4, 1] });
  };

  const tilting = tilt && alive;

  return (
    <motion.div
      ref={wrap}
      className={`owl relative ${interactive ? "cursor-pointer" : ""} ${className}`}
      style={tilting ? { rotateX: rx, rotateY: ry, transformPerspective: 1000 } : undefined}
      onPointerMove={
        tilting
          ? (e) => {
              const r = e.currentTarget.getBoundingClientRect();
              mx.set(((e.clientX - r.left) / r.width) * 2 - 1);
              my.set(((e.clientY - r.top) / r.height) * 2 - 1);
            }
          : undefined
      }
      onPointerLeave={() => {
        mx.set(0);
        my.set(0);
      }}
      onClick={interactive ? poke : undefined}
      role={interactive && onPoke ? "button" : undefined}
      aria-label={interactive && onPoke ? "Say hi to Buddy" : undefined}
    >
      <motion.div animate={hop} className="absolute inset-0 origin-bottom">
        <motion.div
          className="absolute inset-0 origin-bottom"
          animate={alive ? { scaleY: [1, 1.012, 1], scaleX: [1, 0.996, 1] } : undefined}
          transition={{ duration: 3.8, repeat: Infinity, ease: "easeInOut" }}
          whileHover={alive ? { scale: 1.02 } : undefined}
        >
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2" style={fit ? { width: fit.w, height: fit.h } : { width: "100%", height: "100%" }}>
            <Image src={cutout ? img.src.replace(".png", "-cut.png") : img.src} alt={img.alt} width={img.w} height={img.h} priority={priority} sizes={sizes} className="h-full w-full object-contain" draggable={false} />
            {fit && alive && boxes.map((b, i) => <Eye key={i} pose={pose} i={i} box={b} lookX={lookX} lookY={lookY} lid={lid} />)}
          </div>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

export function Avatar({ className = "h-8 w-8" }: { className?: string }) {
  return <Image src="/buddy/avatar.png" alt="" width={128} height={128} className={`rounded-full ${className}`} />;
}
