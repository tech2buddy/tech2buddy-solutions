"use client";

import { useEffect } from "react";
import { motion, useReducedMotion } from "motion/react";

/** Every page glides in: a short fade and rise, and the scroll resets to the top. */
export default function Template({ children }: { children: React.ReactNode }) {
  const reduce = useReducedMotion();
  useEffect(() => {
    if (!window.location.hash) window.scrollTo(0, 0);
  }, []);
  return (
    <motion.main
      className="overflow-x-clip"
      initial={reduce ? false : { opacity: 0, y: 24, filter: "blur(6px)" }}
      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      transition={{ duration: 0.6, ease: [0.2, 0.8, 0.2, 1] }}
    >
      {children}
    </motion.main>
  );
}
