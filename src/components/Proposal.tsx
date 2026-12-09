"use client";

import { PageIntro } from "./PageTag";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import Mark from "./Mark";
import Button from "./Button";
import { site, waLink } from "@/lib/site";
import { offerFor } from "@/lib/pricing";

const types = ["Website", "Web app / portal", "Mobile app", "Business system", "Care plan", "Tender / partnership", "Bulk tech supply"];
const budgets = ["Under R25k", "R25k – R75k", "R75k – R250k", "R250k+", "Not sure yet"];
const timelines = ["ASAP", "1–3 months", "3–6 months", "Just exploring"];

function Chips({ options, value, onChange }: { options: string[]; value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => (
        <button
          type="button"
          key={o}
          onClick={() => onChange(o)}
          className={`min-h-11 rounded-full px-4 py-2 text-[14px] transition-all duration-300 active:scale-95 ${value === o ? "bg-ink text-white" : "bg-surface text-ink/80 hover:bg-black/[0.07]"}`}
        >
          {o}
        </button>
      ))}
    </div>
  );
}

const budgetCap: Record<string, number> = { "Under R25k": 25000, "R25k – R75k": 75000, "R75k – R250k": 250000 };

function Swap({ v }: { v: string }) {
  return (
    <span className="relative inline-grid overflow-hidden text-right">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span key={v} initial={{ y: "100%", opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: "-100%", opacity: 0 }} transition={{ type: "spring", stiffness: 400, damping: 32 }}>
          {v}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

/** Live summary of the request: updates as the form is filled, so people see the price floor and what happens next. */
function Brief({ type, budget, timeline }: { type: string; budget: string; timeline: string }) {
  const o = offerFor(type);
  const floor = Number(o?.from.replace(/\D/g, "") || 0);
  const tight = !!floor && budgetCap[budget] !== undefined && floor > budgetCap[budget];
  const rows: [string, string][] = [
    ["Project", type],
    ["Starts from", o ? `${o.from}${o.unit ?? ""}` : "Quoted"],
    ["Typical build", o?.duration ?? "Per brief"],
    ["Your budget", budget || "Not set"],
    ["Your timeline", timeline || "Not set"],
  ];
  return (
    <div className="card p-6">
      <div className="flex items-center justify-between">
        <p className="font-display text-lg font-semibold tracking-tight">Your brief</p>
        <Mark size={30} />
      </div>
      <dl className="mt-4 divide-y divide-line text-[14px]">
        {rows.map(([k, v]) => (
          <div key={k} className="flex items-center justify-between gap-4 py-2.5">
            <dt className="text-muted">{k}</dt>
            <dd className="font-medium">
              <Swap v={v} />
            </dd>
          </div>
        ))}
      </dl>
      {o && (
        <ul className="mt-3 flex flex-wrap gap-1.5">
          {o.includes.map((t) => (
            <li key={t} className="rounded-full bg-surface px-2.5 py-1 text-[12px] text-ink/70">
              {t}
            </li>
          ))}
        </ul>
      )}
      <AnimatePresence>
        {tight && (
          <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden text-[13px] leading-relaxed text-[#b45309]">
            <span className="mt-4 block rounded-2xl bg-[#fff6e6] p-3">That&apos;s tight for this, but we can often make it work: we start with a smaller first version and add to it over time.</span>
          </motion.p>
        )}
      </AnimatePresence>
      <div className="mt-5 border-t border-line pt-5">
        <p className="text-[13px] font-semibold">What happens next</p>
        <ol className="mt-3 space-y-2.5 text-[14px]">
          {["We reply within 24 hours", "A 30-minute call to plan it", "A fixed quote and signed agreement"].map((t, i) => (
            <li key={t} className="flex items-center gap-3">
              <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-blue/10 text-[12px] font-semibold text-blue">{i + 1}</span>
              {t}
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

const input = "w-full rounded-2xl bg-surface px-4 py-3.5 text-[15px] outline-none ring-blue/40 placeholder:text-ink/35 focus:ring-2";

export default function Proposal() {
  const [type, setType] = useState("Website");
  const [budget, setBudget] = useState("");
  const [timeline, setTimeline] = useState("");
  const [sent, setSent] = useState(false);

  // Arriving from Buddy's guide (or any link) with ?type=...: start with that project picked.
  useEffect(() => {
    const t = setTimeout(() => {
      const want = new URLSearchParams(window.location.search).get("type");
      if (want && types.includes(want)) setType(want);
    }, 0);
    return () => clearTimeout(t);
  }, []);

  const compose = (form: HTMLFormElement) => {
    const d = new FormData(form);
    return [
      `Project request: ${type}`,
      "",
      `Name: ${d.get("name")}`,
      `Company: ${d.get("company") || "-"}`,
      `Email: ${d.get("email")}`,
      `Phone: ${d.get("phone") || "-"}`,
      `Budget: ${budget || "-"}`,
      `Timeline: ${timeline || "-"}`,
      "",
      `${d.get("message")}`,
    ].join("\n");
  };

  return (
    <section id="proposal" className="mx-auto max-w-[1280px] px-5 pb-28 pt-24 md:px-8 md:pb-36 md:pt-28">
      <PageIntro
        page="contact"
        title="Tell us what"
        muted="you're building."
        sub="Share a few details and we'll reply within 24 hours with next steps and, if we can, a rough price."
      />
      <div className="mt-8 grid gap-8 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-5">
          <div className="max-w-[400px] lg:sticky lg:top-28">
            <Brief type={type} budget={budget} timeline={timeline} />
          </div>
        </div>

        <form
          className="card space-y-8 p-6 md:p-10 lg:col-span-7"
          onSubmit={(e) => {
            e.preventDefault();
            const body = compose(e.currentTarget);
            window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(`Proposal request: ${type}`)}&body=${encodeURIComponent(body)}`;
            setSent(true);
          }}
        >
          <div>
            <p className="mb-3 text-[15px] font-medium">What do you need?</p>
            <Chips options={types} value={type} onChange={setType} />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <input name="name" required placeholder="Your name" className={input} autoComplete="name" />
            <input name="company" placeholder="Company (optional)" className={input} autoComplete="organization" />
            <input name="email" type="email" required placeholder="Email" className={input} autoComplete="email" />
            <input name="phone" type="tel" placeholder="Phone (optional)" className={input} autoComplete="tel" />
          </div>
          <div>
            <p className="mb-3 text-[15px] font-medium">Budget</p>
            <Chips options={budgets} value={budget} onChange={setBudget} />
          </div>
          <div>
            <p className="mb-3 text-[15px] font-medium">Timeline</p>
            <Chips options={timelines} value={timeline} onChange={setTimeline} />
          </div>
          <textarea name="message" required rows={4} placeholder="What do you want to build, what problem will it solve, and who will use it?" className={`${input} resize-none`} />
          {/* side by side on every screen; on phones they share the width equally */}
          <div className="grid grid-cols-2 gap-2 sm:flex sm:gap-3">
            <Button type="submit" size="lg" arrow className="w-full max-sm:px-3 max-sm:text-[15px] sm:w-auto">
              Send request
            </Button>
            <Button
              variant="ghost"
              size="lg"
              className="w-full max-sm:px-3 max-sm:text-[15px] sm:w-auto"
              onClick={(e) => {
                const form = e.currentTarget.form!;
                if (!form.reportValidity()) return;
                window.open(waLink(compose(form)), "_blank", "noopener");
              }}
            >
              <span className="sm:hidden">WhatsApp</span>
              <span className="max-sm:hidden">Send via WhatsApp</span>
            </Button>
          </div>
          {sent && <p className="text-[14px] text-muted">Your email app should open with the request ready to send. Prefer WhatsApp? Use the button above.</p>}
        </form>
      </div>
    </section>
  );
}
