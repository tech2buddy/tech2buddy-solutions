"use client";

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
  const owlY = useTransform(scrollYProgress, [0, 1], [0, 120]);
  const owlScale = useTransform(scrollYProgress, [0, 1], [1, 0.92]);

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
            <RevealLines onLoad delay={0.1} lines={["Less paperwork.", <span key="2" className="text-muted">More business.</span>]} />
          </h1>
          <FadeUp onLoad delay={0.35}>
            <p className="mt-7 max-w-lg text-lg leading-relaxed text-muted md:text-[21px]">
              We build websites, apps and business systems for South African companies. Your spreadsheets, paperwork and
              WhatsApp chaos become tools that run themselves.
            </p>
          </FadeUp>
          <FadeUp onLoad delay={0.45} className="mt-9 flex flex-wrap gap-3">
            <Button href="/contact" size="lg" pulse>
              Start a project
            </Button>
            <Button href="/work" variant="ghost" size="lg" arrow>
              View our work
            </Button>
          </FadeUp>
          <FadeUp onLoad delay={0.55}>
            <HeroProof />
          </FadeUp>
        </div>

        <motion.div
          style={reduce ? undefined : { y: owlY, scale: owlScale }}
          className="relative lg:col-span-6"
        >
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.2, delay: 0.25, ease: [0.2, 0.8, 0.2, 1] }}
            className="relative mx-auto aspect-[4/4.6] max-w-[330px] sm:max-w-[460px] lg:max-w-[560px]"
          >
            {/* Soft halo */}
            <div className="absolute inset-[8%] rounded-full bg-gradient-to-b from-[#eef2ff] to-white" />
            <div className="absolute left-1/2 top-[38%] h-[46%] w-[46%] -translate-x-1/2 rounded-full bg-blue/10 blur-3xl" />
            <div className="animate-float relative h-full w-full">
              <Owl
                pose="wave"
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
      </div>
    </section>
  );
}
