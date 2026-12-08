"use client";

import { motion, useReducedMotion, type Variants } from "motion/react";

const ease = [0.2, 0.8, 0.2, 1] as const;

/** Headline lines that slide up from behind a mask, one after another. */
export function RevealLines({
  lines,
  className = "",
  lineClassName = "",
  delay = 0,
  onLoad = false,
}: {
  lines: React.ReactNode[];
  className?: string;
  lineClassName?: string;
  delay?: number;
  onLoad?: boolean;
}) {
  const reduce = useReducedMotion();
  const line: Variants = {
    hidden: { y: "110%" },
    show: (i: number) => ({ y: "0%", transition: { duration: 1, delay: delay + i * 0.09, ease } }),
  };
  // The trigger lives on the visible wrapper: the masked lines themselves are clipped,
  // so an observer on them would never see them enter the viewport.
  return (
    <motion.span
      className={`block ${className}`}
      initial={reduce ? false : "hidden"}
      {...(onLoad ? { animate: "show" } : { whileInView: "show", viewport: { once: true, margin: "-60px" } })}
    >
      {lines.map((l, i) => (
        <span key={i} className={`block overflow-hidden pb-[0.08em] ${lineClassName}`}>
          <motion.span className="block" variants={line} custom={i}>
            {l}
          </motion.span>
        </span>
      ))}
    </motion.span>
  );
}

/** Small, quiet fade-up for supporting content. */
export function FadeUp({
  children,
  delay = 0,
  className = "",
  onLoad = false,
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
  onLoad?: boolean;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y: 14 }}
      {...(onLoad ? { animate: { opacity: 1, y: 0 } } : { whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: "-60px" } })}
      transition={{ duration: 0.8, delay, ease }}
    >
      {children}
    </motion.div>
  );
}
