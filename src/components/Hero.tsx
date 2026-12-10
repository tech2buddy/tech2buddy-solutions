"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import Owl from "./Owl";
import Button from "./Button";
import HeroProof from "./HeroProof";
import { RevealLines, FadeUp } from "./Reveal";

const bubbles = ["Howzit! I'm Buddy.", "Got an idea?", "Let's engineer it."];
const pokes = ["Hehe, that tickles!", "Hoo goes there?", "I'm all ears. Well, feathers.", "Let's build something!", "Owl be right with you."];

export default function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const [i, setI] = useState(0);
  const [poke, setPoke] = useState<string | null>(null);
  const pokeN = useRef(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  // desktop: Buddy drifts back as you scroll away. Phones: he rises up out of the "sunrise" as you scroll in.
  const [wide, setWide] = useState(true);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const sync = () => setWide(mq.matches);
    const t = setTimeout(sync, 0);
    mq.addEventListener("change", sync);
    return () => {
      clearTimeout(t);
      mq.removeEventListener("change", sync);
    };
  }, []);
  const owlY = useTransform(scrollYProgress, [0, 0.35, 1], wide ? [0, 42, 120] : [0, -70, -70]);
  const owlScale = useTransform(scrollYProgress, [0, 0.35, 1], wide ? [1, 0.97, 0.92] : [0.94, 1.04, 1.04]);
  const sunScale = useTransform(scrollYProgress, [0, 0.35], [0.85, 1.15]);

  useEffect(() => {
    const id = setInterval(() => setI((n) => (n + 1) % bubbles.length), 3200);
    return () => clearInterval(id);
  }, []);
  useEffect(() => {
    if (!poke) return;
    const id = setTimeout(() => setPoke(null), 2200);
    return () => clearTimeout(id);
  }, [poke]);

  return (
    <section ref={ref} id="top" className="relative mx-auto max-w-[1280px] px-5 pt-28 md:px-8 md:pt-32">
      <p className="sr-only">Tip: click Buddy the owl.</p>
      <div className="grid items-center gap-8 lg:grid-cols-12">
        <div className="relative z-10 lg:col-span-6">
          <h1 className="text-[clamp(2.25rem,12vw,4.5rem)] font-semibold leading-[0.98] tracking-[-0.05em] sm:text-7xl xl:text-[5.5rem]">
            <RevealLines onLoad delay={0.1} lines={["Software, built.", <span key="2" className="text-muted">Tech, supplied.</span>]} />
          </h1>
          <FadeUp onLoad delay={0.35}>
            <p className="mt-7 max-w-lg text-lg leading-relaxed text-muted md:text-[21px]">
              <strong className="font-semibold text-ink">Tech2Buddy Solutions</strong> is a South African tech company. Our studio
              builds websites, apps and business systems, and our store supplies the devices and accessories your team runs on.
              For students, businesses and government.
            </p>
          </FadeUp>
          <FadeUp onLoad delay={0.45} className="mt-8 flex flex-wrap gap-2 sm:mt-9 sm:gap-3">
            <Button href="/contact" size="lg" pulse className="max-sm:h-12 max-sm:px-4 max-sm:text-[15px]">
              Start a project
            </Button>
            <Button href="/store" variant="ghost" size="lg" arrow className="max-sm:h-12 max-sm:px-5 max-sm:text-[15px]">
              Store
            </Button>
          </FadeUp>
          {/* sellers: to the plans for a store of their own, worded so it can't be mixed up with ours */}
          <FadeUp onLoad delay={0.5} className="mt-2">
            <Link href="/e-commerce" className="group inline-flex min-h-11 items-center text-[14px] text-muted">
              <span>
                Selling?{" "}
                <span className="whitespace-nowrap font-semibold text-blue underline-offset-4 group-hover:underline dark:text-[#8ea6ff]">
                  Open your own store for free{" "}
                  <span aria-hidden className="inline-block transition-transform group-hover:translate-x-1">
                    →
                  </span>
                </span>
              </span>
            </Link>
          </FadeUp>
          <FadeUp onLoad delay={0.55} className="hidden lg:block">
            <HeroProof />
          </FadeUp>
        </div>

        <motion.div
          style={reduce ? undefined : { y: owlY, scale: owlScale }}
          className="relative -mt-2 lg:col-span-6 lg:mt-0"
        >
          {/* Phones: a blue sunrise Buddy rises out of, right under the buttons */}
          <motion.div
            aria-hidden
            style={reduce ? undefined : { scale: sunScale }}
            className="pointer-events-none absolute bottom-[-6%] left-1/2 aspect-square w-[118%] max-w-[560px] -translate-x-1/2 rounded-full lg:hidden"
          >
            <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_50%_42%,#c9d6ff_0%,#e3eaff_30%,#f2f5ff_50%,rgba(242,245,255,0)_70%)] dark:bg-[radial-gradient(circle_at_50%_42%,rgba(47,91,255,.42)_0%,rgba(47,91,255,.16)_35%,rgba(47,91,255,0)_68%)]" />
            <div className="absolute inset-[18%] rounded-full bg-[radial-gradient(closest-side,rgba(47,91,255,.2),rgba(47,91,255,.08)_55%,transparent)]" />
            <div className="absolute inset-[12%] rounded-full border border-blue/15" />
            {/* a slow orbit with two satellites */}
            <motion.div
              className="absolute inset-[4%] rounded-full border border-dashed border-blue/20"
              animate={reduce ? undefined : { rotate: 360 }}
              transition={{ duration: 40, ease: "linear", repeat: Infinity }}
            >
              <span className="absolute left-1/2 top-0 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue shadow-[0_0_0_5px_rgba(47,91,255,.15)]" />
              <span className="absolute bottom-[14%] left-[6%] h-1.5 w-1.5 rounded-full bg-[#f5a524]" />
            </motion.div>
            <div className="absolute inset-[26%] rounded-full border border-blue/10" />
          </motion.div>
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 140, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: "spring", stiffness: 70, damping: 14, mass: 1.1, delay: 0.35 }}
            className="relative mx-auto aspect-[4/4.6] max-w-[360px] sm:max-w-[460px] lg:max-w-[560px]"
          >
            {/* Soft halo */}
            <div className="absolute inset-[8%] hidden rounded-full bg-gradient-to-b from-[#eef2ff] to-white lg:block dark:from-[#1a2140] dark:to-[#0b0b0d]" />
            <div className="absolute left-1/2 top-[30%] h-[62%] w-[62%] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(47,91,255,.1),rgba(47,91,255,.04)_55%,transparent)]" />
            {/* phones: he rises out of the sunrise, so his legs fade into it like a horizon */}
            <div className="animate-float relative h-full w-full [mask-image:linear-gradient(to_bottom,#000_70%,transparent_88%)] lg:[mask-image:none]">
              <Owl
                pose="wave"
                cutout
                priority
                className="h-full w-full"
                sizes="(max-width: 1024px) 90vw, 560px"
                onPoke={() => setPoke(pokes[pokeN.current++ % pokes.length])}
              />
            </div>

            <div className="pointer-events-none absolute left-0 top-[10%] sm:left-[2%]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={poke ?? i}
                  initial={{ opacity: 0, y: 8, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.98 }}
                  transition={{ duration: 0.35 }}
                  className="glass rounded-2xl rounded-br-md px-4 py-3 text-[15px] font-medium"
                >
                  {poke ?? bubbles[i]}
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="glass absolute bottom-[16%] right-0 hidden rounded-2xl px-4 py-3 sm:block">
              <p className="text-[12px] text-muted">Our promise</p>
              <p className="text-lg font-semibold tracking-tight">A reply within 24 hours</p>
            </div>
          </motion.div>
        </motion.div>

        {/* Phones: the promises come after Buddy, so he gets the first screen */}
        <FadeUp onLoad delay={0.6} className="relative z-10 -mt-20 lg:hidden">
          <HeroProof />
        </FadeUp>
      </div>
    </section>
  );
}
