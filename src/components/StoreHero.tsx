"use client";

import Image from "next/image";
import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import Button from "./Button";

/**
 * The storefront hero, Shopify style: one big photo filling the banner, a dark fade so the words read,
 * and the headline with two buttons over it. Swap the photo by replacing public/store/hero.jpg
 * (wide, at least 2400px across, with the subject on the right; the words sit on the left).
 */
// Current photo: "a computer desk with a keyboard, mouse and cell phone" by Oakywood on Unsplash
// (unsplash.com/photos/mJaLWCgI1KY), free under the Unsplash License. Mirrored on desktop so the phone sits right of the words.
export const HERO_PHOTO = "/store/hero.jpg";


export default function StoreHero() {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const photoY = useTransform(scrollYProgress, [0, 1], ["0%", reduce ? "0%" : "12%"]);
  const photoScale = useTransform(scrollYProgress, [0, 1], [1, reduce ? 1 : 1.06]);

  const rise = (i: number) =>
    reduce ? {} : { initial: { opacity: 0, y: 22 }, animate: { opacity: 1, y: 0 }, transition: { delay: 0.15 + i * 0.08, duration: 0.8, ease: [0.2, 0.7, 0.2, 1] as const } };

  return (
    <div ref={ref} className="relative isolate flex min-h-[100svh] items-end overflow-hidden bg-[#0b1033] text-white sm:min-h-[680px] md:min-h-[100svh] lg:max-h-[960px]">
      {/* the photo, drifting slowly as you scroll */}
      <motion.div aria-hidden className="absolute inset-0 -z-10" style={{ y: photoY, scale: photoScale }}>
        <Image src={HERO_PHOTO} alt="" fill priority quality={90} sizes="(max-width: 1023px) 130vh, 100vw" className="object-cover object-[36%_60%] lg:-scale-x-100 lg:object-[50%_62%]" />
      </motion.div>
      {/* fades so the words always read, whatever the photo */}
      <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-40 bg-[linear-gradient(180deg,rgba(5,8,25,.55),transparent)]" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(0deg,rgba(5,8,25,.85)_0%,rgba(5,8,25,.35)_45%,rgba(5,8,25,.1)_100%)] lg:bg-[linear-gradient(90deg,rgba(5,8,25,.82)_0%,rgba(5,8,25,.45)_45%,rgba(5,8,25,0)_75%)]" />

      <div className="mx-auto w-full max-w-[1280px] px-5 pb-12 pt-32 md:px-8 md:pb-16 lg:pb-24">
        <div className="max-w-[620px]">
          <motion.p {...rise(0)} className="text-[12px] font-semibold uppercase tracking-[0.22em] text-white/70 sm:text-[13px]">
            Tech2Buddy Store
          </motion.p>
          <motion.h1 {...rise(1)} className="mt-3 text-[clamp(2.6rem,7vw,5.4rem)] font-semibold leading-[0.95] tracking-[-0.045em]">
            Tech that keeps you going.
          </motion.h1>
          <motion.p {...rise(2)} className="mt-4 max-w-[480px] text-[16px] leading-relaxed text-white/80 sm:text-[18px]">
            Chargers, power banks, earphones and accessories at fair prices. Order online, pay safely, and we&apos;ll bring it to you.
          </motion.p>
          <motion.div {...rise(3)} className="mt-7 flex flex-wrap gap-3">
            <Button href="/store/shop" size="lg" arrow className="max-sm:h-12 max-sm:px-6 max-sm:text-[15px]">
              Shop now
            </Button>
            <Button href="/business" variant="light" size="lg" arrow className="max-sm:h-12 max-sm:px-6 max-sm:text-[15px]">
              Bulk quote
            </Button>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
