"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";

type Step = { title: string; body: string; gets: string };
const MS = 3600;

/**
 * Phones: the whole process in one card. It plays through the steps on its own while you look at it
 * (a bar shows the time to the next one); tap any number to jump there, and it stops auto-playing.
 */
export default function StepsTour({ steps, className = "" }: { steps: Step[]; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.6 });
  const reduce = useReducedMotion();
  const [at, setAt] = useState(0);
  const [auto, setAuto] = useState(true);
  const playing = auto && inView && !reduce;

  useEffect(() => {
    if (!playing) return;
    const id = setTimeout(() => setAt((n) => (n + 1) % steps.length), MS);
    return () => clearTimeout(id);
  }, [playing, at, steps.length]);

  const pick = (i: number) => {
    setAuto(false);
    setAt(i);
  };
  const s = steps[at];

  return (
    <div ref={ref} className={`panel overflow-hidden p-5 ${className}`}>
      {/* the track */}
      <div className="relative flex items-center justify-between">
        <div className="absolute inset-x-4 top-1/2 h-[2px] -translate-y-1/2 bg-black/[0.08]" />
        <motion.div
          className="absolute left-4 top-1/2 h-[2px] -translate-y-1/2 bg-blue"
          animate={{ width: `calc((100% - 2rem) * ${at / (steps.length - 1)})` }}
          transition={{ type: "spring", stiffness: 200, damping: 30 }}
        />
        {steps.map((st, i) => (
          <button
            key={st.title}
            type="button"
            onClick={() => pick(i)}
            aria-label={`Step ${i + 1}: ${st.title}`}
            aria-current={i === at ? "step" : undefined}
            className="relative grid h-10 w-10 place-items-center"
          >
            <motion.span
              className="grid h-8 w-8 place-items-center rounded-full text-[13px] font-semibold"
              animate={{
                scale: i === at ? 1.12 : 1,
                backgroundColor: i <= at ? "#2f5bff" : "#ffffff",
                color: i <= at ? "#ffffff" : "rgba(29,29,31,.4)",
                boxShadow: i === at ? "0 0 0 5px rgba(47,91,255,.15)" : "0 0 0 1px rgba(0,0,0,.08)",
              }}
              transition={{ type: "spring", stiffness: 380, damping: 26 }}
            >
              {i < at ? "✓" : i + 1}
            </motion.span>
          </button>
        ))}
      </div>

      {/* the step */}
      <div className="relative mt-5 min-h-[148px]">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={at}
            initial={reduce ? false : { opacity: 0, x: 28 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -28 }}
            transition={{ duration: 0.3, ease: [0.2, 0.8, 0.2, 1] }}
          >
            <p className="text-[13px] font-medium text-blue">
              Step {at + 1} of {steps.length}
            </p>
            <h3 className="mt-1 font-display text-[28px] font-semibold leading-tight tracking-[-0.035em]">{s.title}</h3>
            <p className="mt-1.5 text-[15px] leading-relaxed text-muted">{s.body}</p>
            <p className="mt-3 inline-block rounded-lg bg-white px-2.5 py-1.5 text-[13px] text-ink/70">You get: {s.gets}</p>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* time to the next step while it plays */}
      <div className="mt-4 h-[3px] overflow-hidden rounded-full bg-black/[0.06]" aria-hidden>
        {playing && (
          <motion.div key={at} className="h-full origin-left rounded-full bg-blue/60" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: MS / 1000, ease: "linear" }} />
        )}
      </div>
    </div>
  );
}
