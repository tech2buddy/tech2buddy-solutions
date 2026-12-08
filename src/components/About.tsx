"use client";

import PageTag from "./PageTag";
import { motion } from "motion/react";
import Mark from "./Mark";
import Button from "./Button";
import Swipe from "./Swipe";
import { RevealLines, FadeUp } from "./Reveal";
import { site, waLink } from "@/lib/site";

const story = [
  { when: "2024", title: "A store, started at varsity", body: "Tech2Buddy began selling chargers and accessories to fellow students: fair prices, WhatsApp ordering, delivered on campus.", done: true },
  { when: "2026", title: "The studio opens", body: "The same care goes into software: websites, apps and business systems for South African companies.", done: true },
  { when: "2027", title: "First client systems & care plans", body: "Deliver our first client builds and grow recurring support revenue alongside the store.", done: false },
  { when: "2028", title: "Public-sector ready, small team", body: "Fully registered for tenders, partnering with larger contractors, and hiring our first engineers.", done: false },
];

const model = [
  { k: "Store", v: "Tech accessories for students, offices and bulk buyers. Revenue since day one.", tag: "Now" },
  { k: "Studio", v: "Fixed-price builds: websites, apps and business systems.", tag: "Now" },
  { k: "Care plans", v: "Monthly hosting, support and improvements for what we build. Recurring revenue.", tag: "Growing" },
];

export default function About() {
  const f = site.founder;
  return (
    <section className="mx-auto max-w-[1280px] px-5 pb-28 pt-32 md:px-8 md:pb-36 md:pt-40">
      <div className="grid items-end gap-10 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <PageTag page="about" />
          <h1 className="h-section mt-5">
            <RevealLines onLoad lines={["Started in a varsity res.", <span key="2" className="text-muted">Built to last.</span>]} />
          </h1>
        </div>
        <FadeUp onLoad delay={0.3} className="lg:col-span-4">
          <p className="text-lg leading-relaxed text-muted">
            One brand, two businesses that feed each other: a tech store that has traded since {site.founded}, and a software studio that builds what South African businesses run on.
          </p>
        </FadeUp>
      </div>

      {/* Story and plan */}
      <Swipe className="mt-14 md:mt-20" bp="md" grid="md:grid-cols-2 md:gap-4 lg:grid-cols-4" item="w-[78%] max-w-[300px]" label="Our story">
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
              "No account managers or hand-offs. The person who scopes your project is the person who builds it, and stays on to support it."}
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

      {/* Partners & investors */}
      <div className="mt-28 overflow-hidden rounded-[32px] bg-ink p-8 text-white md:p-14">
        <div className="grid items-center gap-10 md:grid-cols-12">
          <div className="md:col-span-8">
            <p className="text-[13px] font-semibold text-[#7ea0ff]">Partners & investors</p>
            <h2 className="h-section mt-4">
              <RevealLines lines={["Building something", <span key="2" className="text-white/50">worth backing.</span>]} />
            </h2>
            <p className="mt-6 max-w-lg text-lg leading-relaxed text-white/60">
              Main contractors, suppliers and early investors: we&apos;d love to talk. Ask for our company profile and plan.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button href={`mailto:${site.email}?subject=${encodeURIComponent("Partnership / investor enquiry")}`} variant="light" size="lg" arrow>
                Email us
              </Button>
              <Button href={waLink("Hi Tech2Buddy, I'd like to talk about a partnership.")} variant="dark" size="lg" className="ring-1 ring-white/20">
                WhatsApp
              </Button>
            </div>
          </div>
          <div className="mx-auto w-40 md:col-span-4 md:w-56">
            <Mark size="100%" tone="white" />
          </div>
        </div>
      </div>
    </section>
  );
}
