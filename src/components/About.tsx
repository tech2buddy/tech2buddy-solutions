"use client";

import { PageIntro } from "./PageTag";
import { motion } from "motion/react";
import Mark from "./Mark";
import Button from "./Button";
import Swipe from "./Swipe";
import { RevealLines, FadeUp } from "./Reveal";
import { site, waLink } from "@/lib/site";

const story = [
  { when: "2024", title: "A store, started at varsity", body: "Tech2Buddy started by selling chargers and accessories to fellow students at fair prices, with WhatsApp ordering and delivery on campus.", done: true },
  { when: "2026", title: "The studio opens", body: "We bring the same care to software: websites, apps and business systems for South African companies.", done: true },
  { when: "2027", title: "First client projects and care plans", body: "Finish our first client projects and grow monthly support work alongside the store.", done: false },
  { when: "2028", title: "Ready for government work", body: "Fully registered for tenders, working with bigger contractors, and hiring our first developers.", done: false },
];

const model = [
  { k: "Store", v: "Tech accessories for students, offices and bulk buyers. Making money since day one.", tag: "Now" },
  { k: "Studio", v: "Websites, apps and business systems, built for a fixed price.", tag: "Now" },
  { k: "Care plans", v: "Monthly hosting, support and improvements for the things we build.", tag: "Growing" },
];

export default function About() {
  const f = site.founder;
  return (
    <section className="mx-auto max-w-[1280px] px-5 pb-28 pt-24 md:px-8 md:pb-36 md:pt-28">
      <PageIntro
        page="about"
        title="It started in a varsity res."
        muted="Built to last."
        sub={`One brand, two businesses that help each other: a tech store that's been trading since ${site.founded}, and a software studio that builds the tools South African businesses need.`}
      />

      {/* Story and plan */}
      <Swipe className="mt-6 md:mt-8" bp="md" grid="md:grid-cols-2 md:gap-4 lg:grid-cols-4" item="w-[78%] max-w-[300px]" label="Our story">
        {story.map((s, i) => (
          <FadeUp key={s.when} delay={i * 0.07} className="h-full">
            <div className={`relative flex h-full flex-col rounded-[28px] p-6 md:p-7 ${s.done ? "panel" : "border border-dashed border-ink/15"}`}>
              <div className="flex items-center justify-between">
                <span className="font-display text-3xl font-semibold tracking-tight">{s.when}</span>
                <span className={`rounded-full px-2.5 py-0.5 text-[12px] font-medium ${s.done ? "bg-white text-ink/70" : "bg-blue/10 text-blue"}`}>{s.done ? "Done" : "The plan"}</span>
              </div>
              <h3 className="mt-6 text-xl font-semibold tracking-tight md:mt-8">{s.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-muted">{s.body}</p>
            </div>
          </FadeUp>
        ))}
      </Swipe>

      {/* Traction: only real numbers */}
      {site.traction.length > 0 && (
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {site.traction.map((t) => (
            <div key={t.label} className="card p-7">
              <p className="font-display text-5xl font-semibold tracking-[-0.04em]">{t.value}</p>
              <p className="mt-2 text-muted">{t.label}</p>
            </div>
          ))}
        </div>
      )}

      {/* Founder */}
      <div className="mt-20 grid items-center gap-8 md:mt-28 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-5">
          <FadeUp>
            <div className={`panel relative aspect-[4/5] w-full place-items-center overflow-hidden ${f.photo ? "grid max-w-[260px] sm:max-w-[420px]" : "hidden max-w-[420px] lg:grid"}`}>
              {f.photo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={f.photo} alt={f.name} className="absolute inset-0 h-full w-full object-cover" />
              ) : (
                <div className="w-1/2">
                  <Mark size="100%" />
                </div>
              )}
            </div>
          </FadeUp>
        </div>
        <div className="lg:col-span-7">
          <p className="eyebrow">Who you&apos;ll work with</p>
          <h2 className="h-section mt-4">
            <RevealLines lines={[f.name || "Founder-led.", <span key="2" className="text-muted">{f.name ? f.role : "You talk to the builder."}</span>]} />
          </h2>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">
            {f.bio ||
              "No account managers, and nobody passing you along. The person who plans your project builds it, and stays on to support it."}
          </p>
          {f.linkedin && (
            <div className="mt-6">
              <Button href={f.linkedin} variant="ghost" arrow>
                LinkedIn
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Model */}
      <div className="mt-28">
        <p className="eyebrow">How we make money</p>
        <h2 className="h-section mt-4">
          <RevealLines lines={["Three engines.", <span key="2" className="text-muted">One brand.</span>]} />
        </h2>
        <Swipe className="mt-10 md:mt-12" bp="md" grid="md:grid-cols-3 md:gap-4" item="w-[80%] max-w-[320px]" label="How we make money">
          {model.map((m, i) => (
            <FadeUp key={m.k} delay={i * 0.07} className="h-full">
              <div className="card group h-full p-6 md:p-7">
                <div className="flex items-center justify-between">
                  <motion.span className="grid h-11 w-11 place-items-center rounded-full bg-blue text-[15px] font-semibold text-white" whileHover={{ rotate: 90 }}>
                    {i + 1}
                  </motion.span>
                  <span className="text-[12px] font-medium text-muted">{m.tag}</span>
                </div>
                <h3 className="mt-6 text-2xl font-semibold tracking-[-0.03em] md:mt-8">{m.k}</h3>
                <p className="mt-2 leading-relaxed text-muted">{m.v}</p>
              </div>
            </FadeUp>
          ))}
        </Swipe>
      </div>

      {/* Partners & investors (the footer links straight here) */}
      <div id="partners" className="relative isolate mt-24 scroll-mt-28 overflow-hidden rounded-[28px] bg-ink px-7 py-10 text-white sm:px-10 md:rounded-[36px] md:px-14 md:py-14">
        {/* the owl, big and faint behind the words */}
        <div aria-hidden className="pointer-events-none absolute -right-[18%] top-1/2 -z-10 w-[85%] max-w-[460px] -translate-y-1/2 opacity-[0.1] sm:-right-[6%] sm:w-[55%] md:right-[2%] md:w-[38%]">
          <Mark size="100%" tone="white" />
        </div>
        <p className="text-[13px] font-semibold text-[#7ea0ff]">Partners & investors</p>
        <h2 className="mt-3 text-[clamp(2.2rem,5vw,3.8rem)] font-semibold leading-[0.95] tracking-[-0.045em]">
          <RevealLines lines={["Building something", <span key="2" className="text-white/50">worth backing.</span>]} />
        </h2>
        <p className="mt-4 max-w-lg text-[16px] leading-relaxed text-white/60 md:text-[17px]">
          Are you a main contractor, a supplier or an early investor? We&apos;d love to talk. Ask us for our company profile and business plan.
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <Button href={`mailto:${site.email}?subject=${encodeURIComponent("Partnership / investor enquiry")}`} variant="light" size="lg" arrow>
            Email us
          </Button>
          <Button href={waLink("Hi Tech2Buddy, I'd like to talk about a partnership.")} variant="dark" size="lg" className="ring-1 ring-white/20">
            WhatsApp
          </Button>
        </div>
      </div>
    </section>
  );
}
