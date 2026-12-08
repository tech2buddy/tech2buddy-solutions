"use client";

import Link from "next/link";
import { useRef } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";

type Variant = "primary" | "ghost" | "light" | "dark";
type Size = "sm" | "md" | "lg";

const sizes: Record<Size, string> = {
  sm: "h-10 px-5 text-[14px]",
  md: "h-12 px-6 text-[15px]",
  lg: "h-14 px-7 text-[16px]",
};

function Arrow() {
  return (
    <span className="btn-arrow" aria-hidden>
      <svg viewBox="0 0 16 16" fill="none">
        <path d="M3 8h9M8.5 4.5 12 8l-3.5 3.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <svg viewBox="0 0 16 16" fill="none">
        <path d="M3 8h9M8.5 4.5 12 8l-3.5 3.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
}

/**
 * A button that feels alive: it leans toward the cursor (magnetic), a light sweeps across on hover,
 * a soft glow follows the pointer, the arrow slides through, and it springs when pressed.
 */
export default function Button({
  href,
  external,
  variant = "primary",
  size = "md",
  arrow = false,
  block = false,
  pulse = false,
  className = "",
  children,
  ...rest
}: {
  href?: string;
  external?: boolean;
  variant?: Variant;
  size?: Size;
  arrow?: boolean;
  block?: boolean;
  pulse?: boolean;
  className?: string;
  children: React.ReactNode;
} & Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "className" | "children">) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);
  const x = useSpring(useMotionValue(0), { stiffness: 260, damping: 18, mass: 0.4 });
  const y = useSpring(useMotionValue(0), { stiffness: 260, damping: 18, mass: 0.4 });

  const onMove = (e: React.PointerEvent) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const px = e.clientX - r.left;
    const py = e.clientY - r.top;
    el.style.setProperty("--mx", `${px}px`);
    el.style.setProperty("--my", `${py}px`);
    if (reduce || e.pointerType !== "mouse") return;
    x.set(((px - r.width / 2) / r.width) * 10);
    y.set(((py - r.height / 2) / r.height) * 8);
  };
  const onLeave = () => {
    x.set(0);
    y.set(0);
  };

  const cls = `btn btn-${variant} btn-live ${sizes[size]} ${block ? "w-full" : ""} ${className}`;
  const inner = (
    <>
      <span className="btn-glow" aria-hidden />
      <span className="btn-shine" aria-hidden />
      <span className="relative z-[1] inline-flex items-center gap-2">
        {children}
        {arrow && <Arrow />}
      </span>
    </>
  );

  return (
    <motion.span ref={ref} style={{ x, y }} onPointerMove={onMove} onPointerLeave={onLeave} className={`${block ? "flex w-full" : "inline-flex"} ${pulse ? "btn-pulse relative rounded-full" : ""}`}>
      {href ? (
        external || href.startsWith("http") || href.startsWith("mailto:") ? (
          <a href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noreferrer" className={cls}>
            {inner}
          </a>
        ) : (
          <Link href={href} className={cls}>
            {inner}
          </Link>
        )
      ) : (
        <button type="button" {...rest} className={cls}>
          {inner}
        </button>
      )}
    </motion.span>
  );
}
