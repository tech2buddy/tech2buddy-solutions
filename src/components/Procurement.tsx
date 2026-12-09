"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import Mark from "./Mark";
import { PageIntro } from "./PageTag";
import Button from "./Button";
import Swipe from "./Swipe";
import { FadeUp } from "./Reveal";
import { site } from "@/lib/site";

const offer = [
  { title: "Formal quotations & invoices", body: "Itemised quotes, purchase orders and invoices your finance team can process." },
  { title: "Signed agreements", body: "Service agreements, NDAs and support agreements, signed before work starts." },
  { title: "RFQs & tenders", body: "We respond to RFQs and tenders with all the documents you need." },
  { title: "Subcontracting partner", body: "A partner main contractors can rely on for bigger projects." },
];

const faqs = [
  { q: "How do payments work?", a: "For projects, you pay half to start and half at launch, or in stages for bigger work. Care plans are billed monthly. We can also work with your purchase order process." },
  { q: "Who owns the code and design?", a: "You do. Once the project is paid, all code, designs, domains and accounts are yours, in writing." },
  { q: "Will you sign an NDA?", a: "Yes. We're happy to sign your NDA, or provide ours, before you share any details." },
  { q: "How long does a project take?", a: "A one-page starter site takes about a week, a bigger business website 2–4 weeks, and apps and systems 6–12 weeks. You get a timeline with your quote." },
  { q: "What happens after launch?", a: "You can take it over yourself, with full instructions, or stay on a care plan and we'll keep looking after it." },
  { q: "Do you work with the public sector?", a: "Yes. We respond to RFQs and tenders, and partner with larger contractors on bigger programmes." },
];

function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <ul className="divide-y divide-line border-y border-line">
      {faqs.map((f, i) => (
        <li key={f.q}>
          <button onClick={() => setOpen(open === i ? null : i)} className="flex w-full items-center justify-between gap-6 py-6 text-left" aria-expanded={open === i}>
            <span className="text-lg font-medium tracking-tight md:text-xl">{f.q}</span>
            <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full bg-surface text-lg transition-transform duration-300 ${open === i ? "rotate-45" : ""}`}>+</span>
          </button>
          <AnimatePresence initial={false}>
            {open === i && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3 }} className="overflow-hidden">
                <p className="max-w-2xl pb-6 leading-relaxed text-muted">{f.a}</p>
              </motion.div>
            )}
          </AnimatePresence>
        </li>
      ))}
    </ul>
  );
}

export default function Procurement() {
  const c = site.compliance;
  const docs = [
    c.cipcRegistered && "Registered with CIPC",
    c.csdRegistered && `On the Central Supplier Database${c.csdNumber ? ` (${c.csdNumber})` : ""}`,
    c.vatRegistered && "VAT registered",
    c.bbbeeLevel && `B-BBEE ${c.bbbeeLevel}`,
    c.taxCompliant && "SARS tax compliant (TCS pin available)",
  ].filter(Boolean) as string[];

  return (
    <section id="procurement" className="mx-auto max-w-[1280px] px-5 pt-24 md:px-8 md:pt-28">
      <PageIntro
        page="business"
        title="Quotes, contracts"
        muted="and tenders."
        sub="Easy to buy from, easy to work with."
        action={
          <Button href={`mailto:${site.email}?subject=${encodeURIComponent("Quotation request")}`} arrow>
            Request a quote
          </Button>
        }
      />

      <Swipe className="mt-6 md:mt-8" bp="md" grid="md:grid-cols-2 md:gap-4 lg:grid-cols-4" item="w-[78%] max-w-[300px]" label="What you get">
        {offer.map((o, i) => (
          <FadeUp key={o.title} delay={i * 0.06} className="h-full">
            <div className="panel h-full p-6 md:p-7">
              <h3 className="text-lg font-semibold tracking-tight">{o.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-muted">{o.body}</p>
            </div>
          </FadeUp>
        ))}
      </Swipe>

      <FadeUp className="mt-4">
        <div className="card flex flex-col justify-between gap-6 p-7 md:flex-row md:items-center">
          <div>
            <h3 className="text-lg font-semibold tracking-tight">Company documents</h3>
            {docs.length ? (
              <ul className="mt-3 flex flex-wrap gap-2">
                {docs.map((d) => (
                  <li key={d} className="rounded-full bg-surface px-3.5 py-1.5 text-[14px]">✓ {d}</li>
                ))}
              </ul>
            ) : (
              <p className="mt-1 max-w-xl text-muted">Onboarding us as a supplier? Ask for our company profile and the documents your process needs, and we&apos;ll send them.</p>
            )}
          </div>
          <span className="shrink-0">
            <Button href={`mailto:${site.email}?subject=${encodeURIComponent("Company profile request")}`} variant="ghost" arrow>
              Request company profile
            </Button>
          </span>
        </div>
      </FadeUp>

      <div className="mt-28 grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <h3 className="text-3xl font-semibold tracking-[-0.035em] md:text-4xl">Questions, answered.</h3>
          <p className="mt-3 max-w-xs leading-relaxed text-muted">Something we haven&apos;t covered? Ask. A real person replies within one working day.</p>
          <div className="mt-6 hidden max-w-[320px] items-center gap-4 rounded-[28px] bg-surface p-5 lg:flex">
            <Mark size={56} />
            <div className="text-[14px] leading-snug">
              <p className="font-semibold">{site.email}</p>
              <p className="text-muted">Mon–Fri, 08:00–17:00 SAST</p>
            </div>
          </div>
        </div>
        <div className="lg:col-span-8">
          <Faq />
        </div>
      </div>
    </section>
  );
}
