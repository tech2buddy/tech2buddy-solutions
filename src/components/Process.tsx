"use client";

import { useRef } from "react";
import { motion, useScroll, useSpring } from "motion/react";
import { RevealLines, FadeUp } from "./Reveal";

const models = [
  {
    name: "Project",
    price: "Fixed price",
    best: "A defined build: a website, app or system.",
    points: ["Written scope & quote", "50% deposit, 50% on launch", "Launch support included"],
  },
  {
    name: "Care plan",
    price: "Monthly retainer",
    best: "Keeping live products fast, secure and improving.",
    points: ["Hosting, updates & backups", "Agreed response times (SLA)", "Monthly improvement hours"],
    featured: true,
  },
  {
    name: "Partner",
    price: "Contract / tender",
    best: "Larger programmes, tenders and subcontracting.",
    points: ["Dedicated delivery team", "Formal reporting & milestones", "Subcontracting for main contractors"],
  },
];

const steps = [
  { title: "Discover", body: "We learn your business, users and goals.", gets: "Scope document & fixed quote" },
  { title: "Design", body: "Wireframes, then polished screens.", gets: "Clickable prototype" },
  { title: "Build", body: "Engineered properly, reviewed and tested.", gets: "Weekly staging links" },
  { title: "Launch", body: "Go-live, analytics and full handover.", gets: "Live product & documentation" },
  { title: "Support", body: "We stay on to keep it running and improving.", gets: "Monthly report" },
];

const standards = [
  "Code reviewed on every change",
  "Automated testing before release",
  "Daily backups & uptime monitoring",
  "POPIA-conscious data handling",
  "Accessible, mobile-first design",
  "Full documentation & handover",
];

export default function Process() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.55"] });
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

  return (
    <section id="process" className="mx-auto max-w-[1280px] px-5 pt-36 md:px-8 md:pt-48">
      <div className="max-w-3xl">
        <p className="eyebrow">How we work</p>
        <h2 className="h-section mt-4">
          <RevealLines lines={["Clear contracts.", <span key="2" className="text-muted">Zero surprises.</span>]} />
        </h2>
      </div>

      {/* Engagement models */}
      <div className="mt-14 grid gap-4 md:grid-cols-3">
        {models.map((m, i) => (
          <FadeUp key={m.name} delay={i * 0.08}>
            <div className={`flex h-full flex-col rounded-[28px] p-8 ${m.featured ? "bg-ink text-white" : "panel"}`}>
              <div className="flex items-center justify-between">
                <h3 className="text-2xl font-semibold tracking-[-0.03em]">{m.name}</h3>
                {m.featured && <span className="rounded-full bg-white/15 px-3 py-1 text-[12px] font-medium">Most popular</span>}
              </div>
              <p className={`mt-1 text-[15px] ${m.featured ? "text-white/60" : "text-muted"}`}>{m.price}</p>
              <p className="mt-8 text-lg leading-snug">{m.best}</p>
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
      </div>

      {/* Steps */}
      <div ref={ref} className="relative mt-24">
        <div className="h-[2px] w-full rounded-full bg-surface" />
        <motion.div style={{ scaleX: progress }} className="absolute left-0 top-0 h-[2px] w-full origin-left rounded-full bg-blue" />
        <ol className="grid gap-10 pt-10 sm:grid-cols-2 lg:grid-cols-5 lg:gap-6">
          {steps.map((s, i) => (
            <FadeUp key={s.title} delay={i * 0.06}>
              <li>
                <span className="text-[13px] font-medium text-blue">Step {i + 1}</span>
                <h3 className="mt-2 text-xl font-semibold tracking-tight">{s.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-muted">{s.body}</p>
                <p className="mt-4 inline-block rounded-lg bg-surface px-2.5 py-1.5 text-[13px] text-ink/70">You get: {s.gets}</p>
              </li>
            </FadeUp>
          ))}
        </ol>
      </div>

      {/* Standards */}
      <FadeUp className="mt-24">
        <div className="panel grid gap-10 p-8 md:grid-cols-12 md:p-12">
          <div className="md:col-span-4">
            <p className="eyebrow">Engineering standards</p>
            <h3 className="mt-3 text-3xl font-semibold tracking-[-0.035em]">Quality you can audit.</h3>
            <p className="mt-3 text-muted">Every project ships with the same non-negotiables.</p>
          </div>
          <ul className="grid gap-3 sm:grid-cols-2 md:col-span-8">
            {standards.map((s) => (
              <li key={s} className="flex items-center gap-3 rounded-2xl bg-white px-5 py-4 text-[15px] font-medium">
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-blue text-[12px] text-white">✓</span>
                {s}
              </li>
            ))}
          </ul>
        </div>
      </FadeUp>
    </section>
  );
}
