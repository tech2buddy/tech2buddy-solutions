"use client";

import { useRef } from "react";
import { motion, useScroll, useSpring } from "motion/react";
import { RevealLines, FadeUp } from "./Reveal";
import Swipe from "./Swipe";
import StepsTour from "./StepsTour";

const models = [
  {
    name: "Project",
    price: "Fixed price",
    best: "One clear job: a website, an app or a system.",
    points: ["Written plan and quote", "Half to start, half at launch", "Launch support included"],
  },
  {
    name: "Care plan",
    price: "Monthly retainer",
    best: "We keep your site or app fast, safe and up to date.",
    points: ["Hosting, updates & backups", "Agreed response times", "Hours each month for improvements"],
    featured: true,
  },
  {
    name: "Partner",
    price: "Contract / tender",
    best: "Bigger projects, tenders and work for main contractors.",
    points: ["A team just for your project", "Regular reports and set milestones", "We can subcontract for main contractors"],
  },
];

const steps = [
  { title: "Discover", body: "We get to know your business, your customers and your goals.", gets: "A written plan and a fixed quote" },
  { title: "Design", body: "Rough sketches first, then the finished screens.", gets: "A preview you can click through" },
  { title: "Build", body: "We build it, check it and test it properly.", gets: "A link to try it every week" },
  { title: "Launch", body: "We put it live, set up visitor stats and hand everything over.", gets: "Your live product and a how-to guide" },
  { title: "Support", body: "We stay on to keep it running and improving.", gets: "Monthly report" },
];

const standards = [
  "Every change is reviewed",
  "Automatic tests before every release",
  "Daily backups, and alerts if your site goes down",
  "Personal data handled the way POPIA requires",
  "Accessible, mobile-first design",
  "Full documentation & handover",
];

export default function Process() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.55"] });
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

  return (
    <section id="process" className="mx-auto max-w-[1280px] scroll-mt-24 px-5 pt-24 md:px-8 md:pt-48">
      <div className="max-w-3xl">
        <p className="eyebrow">How we work</p>
        <h2 className="h-section mt-4">
          <RevealLines lines={["Clear contracts.", <span key="2" className="text-muted">Zero surprises.</span>]} />
        </h2>
      </div>

      {/* Engagement models */}
      <Swipe className="mt-8 md:mt-14" bp="md" grid="md:grid-cols-3 md:gap-4" item="w-[80%] max-w-[320px]" label="Ways to work with us">
        {models.map((m, i) => (
          <FadeUp key={m.name} delay={i * 0.08} className="h-full">
            <div className={`flex h-full flex-col rounded-[28px] p-6 md:p-8 ${m.featured ? "bg-ink text-white" : "panel"}`}>
              <div className="flex items-center justify-between">
                <h3 className="text-2xl font-semibold tracking-[-0.03em]">{m.name}</h3>
                {m.featured && <span className="rounded-full bg-white/15 px-3 py-1 text-[12px] font-medium">Most popular</span>}
              </div>
              <p className={`mt-1 text-[15px] ${m.featured ? "text-white/60" : "text-muted"}`}>{m.price}</p>
              <p className="mt-5 text-[17px] leading-snug md:mt-8 md:text-lg">{m.best}</p>
              <ul className={`mt-6 space-y-2.5 border-t pt-6 text-[15px] ${m.featured ? "border-white/15 text-white/80" : "border-line text-ink/80"}`}>
                {m.points.map((p) => (
                  <li key={p} className="flex gap-2.5">
                    <span className={m.featured ? "text-amber" : "text-blue"}>✓</span>
                    {p}
                  </li>
                ))}
              </ul>
            </div>
          </FadeUp>
        ))}
      </Swipe>

      {/* Steps */}
      <StepsTour steps={steps} className="mt-12 sm:hidden" />
      <div ref={ref} className="relative mt-16 hidden sm:block md:mt-24">
        <div className="hidden h-[2px] w-full rounded-full bg-surface sm:block" />
        <motion.div style={{ scaleX: progress }} className="absolute left-0 top-0 hidden h-[2px] w-full origin-left rounded-full bg-blue sm:block" />
        <ol className="grid gap-7 sm:grid-cols-2 sm:gap-10 sm:pt-10 lg:grid-cols-5 lg:gap-6">
          {steps.map((s, i) => (
            <FadeUp key={s.title} delay={i * 0.06}>
              <li className="relative pl-10 sm:pl-0">
                <span className="absolute left-0 top-0.5 grid h-6 w-6 place-items-center rounded-full bg-white text-[12px] font-semibold text-blue ring-2 ring-blue sm:hidden">{i + 1}</span>
                <span className="hidden text-[13px] font-medium text-blue sm:inline">Step {i + 1}</span>
                <h3 className="text-xl font-semibold tracking-tight sm:mt-2">{s.title}</h3>
                <p className="mt-1 text-[15px] leading-relaxed text-muted sm:mt-2">{s.body}</p>
                <p className="mt-3 inline-block rounded-lg bg-surface px-2.5 py-1.5 text-[13px] text-ink/70 sm:mt-4">You get: {s.gets}</p>
              </li>
            </FadeUp>
          ))}
        </ol>
      </div>

      {/* Standards */}
      <FadeUp className="mt-16 md:mt-24">
        <div className="panel grid gap-6 p-6 md:grid-cols-12 md:gap-10 md:p-12">
          <div className="md:col-span-4">
            <p className="eyebrow">Engineering standards</p>
            <h3 className="mt-3 text-[26px] font-semibold tracking-[-0.035em] md:text-3xl">Quality you can check.</h3>
            <p className="mt-3 text-muted">Every project gets these, whatever its size.</p>
          </div>
          <ul className="grid grid-cols-2 gap-2 sm:gap-3 md:col-span-8">
            {standards.map((s) => (
              <li key={s} className="flex items-start gap-2 rounded-2xl bg-white px-3 py-3 text-[13px] font-medium leading-snug sm:items-center sm:gap-3 sm:px-5 sm:py-4 sm:text-[15px]">
                <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-blue text-[11px] text-white sm:h-6 sm:w-6 sm:text-[12px]">✓</span>
                {s}
              </li>
            ))}
          </ul>
        </div>
      </FadeUp>
    </section>
  );
}
