"use client";

import PageTag from "./PageTag";
import { useRef } from "react";
import { motion, useScroll, useTransform, useReducedMotion } from "motion/react";
import { projects, clients, type Project } from "@/lib/work";
import { Browser, Phone } from "./Mockups";
import { RevealLines, FadeUp } from "./Reveal";

export function Showcase({ p }: { p: Project }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [50, -50]);
  const yPhone = useTransform(scrollYProgress, [0, 1], [90, -90]);

  return (
    <div ref={ref} className="relative h-full overflow-hidden rounded-[28px] p-8 sm:p-12" style={{ background: `linear-gradient(160deg, ${p.accent}22, ${p.accent}08 60%, #f5f5f7)` }}>
      <div className="relative mx-auto flex h-full max-w-[640px] items-center justify-center">
        {(p.device === "browser" || p.device === "both") && (
          <motion.div style={reduce ? undefined : { y }} className={p.device === "both" ? "w-[86%] -translate-x-[6%]" : "w-full"}>
            <Browser accent={p.accent} image={p.image} />
          </motion.div>
        )}
        {p.device === "phone" && (
          <motion.div style={reduce ? undefined : { y }} className="flex w-full justify-center gap-6">
            <Phone accent={p.accent} className="w-[34%] translate-y-6" />
            <Phone accent={p.accent} className="w-[34%] -translate-y-4" />
          </motion.div>
        )}
        {p.device === "both" && (
          <motion.div style={reduce ? undefined : { y: yPhone }} className="absolute -bottom-2 right-0 w-[26%]">
            <Phone accent={p.accent} />
          </motion.div>
        )}
      </div>
    </div>
  );
}

function ProjectRow({ p, index }: { p: Project; index: number }) {
  const flip = index % 2 === 1;
  return (
    <FadeUp>
      <article className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
        <div className={`aspect-[4/3] lg:col-span-7 ${flip ? "lg:order-2" : ""}`}>
          <Showcase p={p} />
        </div>
        <div className={`lg:col-span-5 ${flip ? "lg:order-1" : ""}`}>
          <div className="flex flex-wrap items-center gap-2 text-[13px] text-muted">
            <span>{p.category}</span>
            <span>·</span>
            <span>{p.client}</span>
            <span>·</span>
            <span>{p.year}</span>
            {p.concept && <span className="ml-1 rounded-full bg-surface px-2.5 py-0.5 text-[12px] font-medium text-ink/70">Concept</span>}
          </div>
          <h3 className="mt-4 text-3xl font-semibold tracking-[-0.035em] md:text-[40px] md:leading-[1.05]">{p.title}</h3>
          <dl className="mt-6 space-y-4">
            {[
              ["The challenge", p.challenge],
              [p.concept ? "Our approach" : "What we built", p.built],
            ].map(([k, v]) => (
              <div key={k}>
                <dt className="text-[13px] font-semibold text-blue">{k}</dt>
                <dd className="mt-1 leading-relaxed text-muted">{v}</dd>
              </div>
            ))}
          </dl>
          {p.metrics?.length ? (
            <div className="mt-6 grid grid-cols-2 gap-3">
              {p.metrics.map((m) => (
                <div key={m.label} className="rounded-2xl bg-surface p-4">
                  <p className="font-display text-3xl font-semibold tracking-tight">{m.value}</p>
                  <p className="mt-1 text-[13px] text-muted">{m.label}</p>
                </div>
              ))}
            </div>
          ) : null}
          <ul className="mt-6 flex flex-wrap gap-2">
            {p.outcomes.map((o) => (
              <li key={o} className="rounded-full border border-line px-3.5 py-1.5 text-[14px]">
                {o}
              </li>
            ))}
          </ul>
        </div>
      </article>
    </FadeUp>
  );
}

function Clients() {
  const slots = clients.length ? clients : Array.from({ length: 6 }, () => null);
  return (
    <div className="mt-28 border-t border-line pt-14 md:mt-36">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <h3 className="text-2xl font-semibold tracking-[-0.03em] md:text-3xl">Companies we work with</h3>
        <p className="max-w-sm text-muted">
          {clients.length ? "Teams across South Africa trust us with their products." : "We're onboarding our first studio partners for 2027. Your logo could be here."}
        </p>
      </div>
      <ul className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {slots.map((c, i) => (
          <li key={i} className="grid h-24 place-items-center rounded-2xl bg-surface px-4 text-center">
            {c ? (
              c.logo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={c.logo} alt={c.name} className="max-h-10 w-auto opacity-70 grayscale transition hover:opacity-100 hover:grayscale-0" />
              ) : (
                <span className="text-lg font-semibold tracking-tight text-ink/60">{c.name}</span>
              )
            ) : (
              <span className="text-[13px] font-medium text-ink/30">Your logo here</span>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Work() {
  return (
    <section id="work" className="mx-auto max-w-[1280px] px-5 pt-32 md:px-8 md:pt-40">
      <div className="max-w-3xl">
        <PageTag page="work" />
        <h1 className="h-section mt-5">
          <RevealLines lines={["Built to perform.", <span key="2" className="text-muted">Designed to last.</span>]} />
        </h1>
      </div>
      <div className="mt-16 space-y-24 md:mt-20 md:space-y-32">
        {projects.map((p, i) => (
          <ProjectRow key={p.slug} p={p} index={i} />
        ))}
      </div>
      <Clients />
    </section>
  );
}
