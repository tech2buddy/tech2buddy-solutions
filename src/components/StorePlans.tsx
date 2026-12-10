"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import Button from "./Button";
import { FadeUp } from "./Reveal";
import Swipe from "./Swipe";
import { waLink } from "@/lib/site";
import { customTier } from "@/lib/admin/custom";
import {
  cheapest,
  featureName,
  monthCost,
  plans,
  type Feature,
  type Plan,
} from "@/lib/admin/plans";

/**
 * The public page for Tech2Buddy online stores: plans, a "what would I pay" calculator,
 * everything compared, and questions. Prices and features come from lib/admin/plans.ts,
 * the same list the admin uses, so this page can't fall out of step with what sellers get.
 */

const r = (n: number) =>
  `R${Math.round(n).toLocaleString("en-ZA").replace(/,/g, " ")}`;
const join = (plan: string) =>
  waLink(
    `Hi Tech2Buddy! I'd like an online store on the ${plan} plan. Please add me to the list.`,
  );

const limit = (n: number | undefined, word: string) =>
  n === undefined ? `Unlimited ${word}` : `${n} ${word}`;

// what every store gets, whatever the plan
const everyPlan = [
  "Your store on any phone or computer",
  "Card and EFT payments built in",
  "Products with photos, prices and stock",
  "Orders, refunds and packing slips",
  "Customers and their order history",
  "A discount code",
  "Run it all from your phone",
  "Secure checkout and POPIA-ready privacy",
];

// the comparison table, in the order a seller thinks about it
const groups: { title: string; rows: Feature[] }[] = [
  { title: "Your store", rows: ["themes", "ownDomain", "removeBranding", "variants"] },
  { title: "Getting paid", rows: ["eftAndCash", "cardMachine", "giftCards"] },
  {
    title: "Orders and delivery",
    rows: ["whatsappAlerts", "courierRates", "courierBooking", "bulkPrint"],
  },
  {
    title: "Selling more",
    rows: [
      "automaticDiscounts",
      "buyXGetY",
      "abandoned",
      "loyalty",
      "newsletter",
    ],
  },
  {
    title: "Running the business",
    rows: [
      "stockHistory",
      "bulkEdit",
      "csv",
      "analytics",
      "profit",
      "prioritySupport",
    ],
  },
];

const faqs = [
  {
    q: "Can I open a store today?",
    a: "Not yet. We're opening stores to a first group of sellers soon. Message us on WhatsApp and we'll add you to the list and set your store up with you.",
  },
  {
    q: "Are there payment fees?",
    a: "Yes. Every online card or EFT payment has a small bank fee, on any platform. Our percentage is on top of that on Start and Grow. On Pro we take nothing per sale.",
  },
  {
    q: "Are there contracts or setup fees?",
    a: "No. Plans are month to month. Move up, move down or leave whenever you like.",
  },
  {
    q: "Why are you cheaper than the big platforms?",
    a: "We charge in rand, so the price doesn't move with the dollar, and we only build what South African stores use: local payments, local couriers and WhatsApp.",
  },
  {
    q: "Who owns my customers and products?",
    a: "You do. You can download your products, orders and customers at any time, and take them with you if you leave.",
  },
  {
    q: "Do prices include VAT?",
    a: "Nothing is added on top: the price you see is what you pay. If a price ever changes, we tell you at least a month ahead.",
  },
  {
    q: "Can you build a store that looks completely different?",
    a: "Yes. Our studio designs custom stores and features. Ask us for a quote.",
  },
];

function Tick({ on, dark }: { on: boolean; dark?: boolean }) {
  return on ? (
    <svg
      viewBox="0 0 20 20"
      className={`mx-auto h-5 w-5 ${dark ? "text-white" : "text-ink"}`}
      fill="none"
      aria-label="Included"
    >
      <path
        d="m5 10.5 3.2 3L15 7"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  ) : (
    <span className="block text-center text-ink/25" aria-label="Not included">
      –
    </span>
  );
}

function PlanCard({ p, best }: { p: Plan; best: boolean }) {
  const dark = p.id === "pro";
  return (
    <div
      className={`flex h-full flex-col rounded-[28px] p-6 md:p-7 ${dark ? "bg-[#0b0d1a] text-white" : "panel"} ${best ? "ring-2 ring-blue" : ""}`}
    >
      <h3 className="text-xl font-semibold tracking-tight">{p.name}</h3>
      <p className="mt-4 flex items-baseline gap-1.5">
        <span className="text-[40px] font-semibold leading-none tracking-[-0.04em] md:text-[44px]">
          {r(p.monthly)}
        </span>
        <span className={dark ? "text-white/60" : "text-muted"}>a month</span>
      </p>
      <p className={`mt-2 text-[15px] font-medium ${dark ? "text-white" : ""}`}>
        {p.feePct ? `+ ${p.feePct}% of each sale` : "Nothing per sale"}
      </p>
      <p
        className={`mt-4 text-[15px] leading-relaxed ${dark ? "text-white/70" : "text-muted"}`}
      >
        {p.pitch}
      </p>
      <ul
        className={`mt-5 space-y-1.5 text-[14.5px] ${dark ? "text-white/85" : ""}`}
      >
        <li>{limit(p.products, "products")}</li>
        <li>{p.staff === 1 ? "Just you" : limit(p.staff, "staff logins")}</li>
        <li>
          {p.codes === undefined
            ? "Unlimited discount codes"
            : `${p.codes} discount code`}
        </li>
        <li>
          {p.features.length
            ? `${p.features.length} extra features`
            : "Everything on every plan"}
        </li>
      </ul>
      <div className="mt-auto pt-7">
        <Button
          href={join(p.name)}
          external
          variant={dark ? "light" : best ? "primary" : "ghost"}
          block
          arrow
        >
          {p.monthly ? `Choose ${p.name}` : "Start free"}
        </Button>
      </div>
    </div>
  );
}

function Calculator({
  sales,
  setSales,
}: {
  sales: number;
  setSales: (n: number) => void;
}) {
  const best = cheapest(sales);
  // the plan being looked at: the cheapest, until someone taps another one
  const [picked, setPicked] = useState<Plan["id"] | null>(null);
  const shown = plans.find((p) => p.id === (picked ?? best.id)) ?? best;
  return (
    <div className="card p-5 sm:p-7 md:p-9">
      <div className="grid gap-5 sm:gap-8 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-5">
          <h2 className="text-[26px] font-semibold tracking-[-0.035em] sm:text-3xl md:text-4xl">
            What would you pay?
          </h2>
          <p className="mt-3 hidden max-w-sm leading-relaxed text-muted sm:block">
            Slide to what you sell in a month. We&apos;ll show the cheapest plan
            for you.
          </p>
          <label className="mt-4 block sm:mt-7">
            <span className="flex items-baseline justify-between gap-3 sm:block">
              <span className="text-[14px] text-muted">You sell a month</span>
              <span className="block text-[28px] font-semibold leading-none tracking-[-0.04em] tabular-nums sm:mt-1 sm:text-[40px]">
                {r(sales)}
              </span>
            </span>
            <input
              type="range"
              min={0}
              max={100_000}
              step={1_000}
              value={sales}
              onChange={(e) => (
                setSales(Number(e.target.value)),
                setPicked(null)
              )}
              className="mt-4 w-full accent-[var(--blue)] sm:mt-5"
              aria-label="Sales a month in rand"
            />
            <span className="mt-1 hidden justify-between text-[12.5px] text-muted sm:flex">
              <span>R0</span>
              <span>R100 000 a month</span>
            </span>
          </label>
        </div>
        {/* phones: three small tiles side by side. Bigger screens: one row per plan with the sum */}
        <ul className="grid grid-cols-3 gap-2 sm:grid-cols-1 sm:gap-3 lg:col-span-7">
          {plans.map((p) => {
            const on = p.id === shown.id;
            return (
              <li key={p.id}>
                <button
                  type="button"
                  onClick={() => setPicked(p.id)}
                  aria-pressed={on}
                  className={`h-full w-full rounded-2xl px-3 py-3 text-center transition-colors active:scale-[0.98] sm:flex sm:items-center sm:justify-between sm:gap-4 sm:px-5 sm:py-4 sm:text-left ${on ? "bg-blue text-white" : "bg-surface hover:bg-black/[0.06]"}`}
                >
                  <span>
                    <span className="block text-[14px] font-semibold sm:text-[17px]">
                      {p.name}
                    </span>
                    <span
                      className={`hidden text-[13.5px] sm:block ${on ? "text-white/75" : "text-muted"}`}
                    >
                      {r(p.monthly)}{" "}
                      {p.feePct ? `+ ${p.feePct}% of ${r(sales)}` : "flat"}
                    </span>
                  </span>
                  <span className="sm:text-right">
                    <span className="mt-0.5 block text-[19px] font-semibold tabular-nums tracking-tight sm:mt-0 sm:text-[24px]">
                      {r(monthCost(p, sales))}
                    </span>
                    <span
                      className={`block text-[11.5px] sm:text-[12.5px] ${on ? "text-white/75" : "text-muted"}`}
                    >
                      {p.id === best.id ? "cheapest" : "a month"}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
      {/* phones: how the tapped plan's price is worked out, and a way to choose it */}
      <div className="mt-3 flex items-center justify-between gap-3 rounded-2xl bg-surface px-4 py-3 sm:hidden">
        <p className="text-[13px] leading-snug">
          <span className="font-semibold">{shown.name}:</span>{" "}
          {r(shown.monthly)}{" "}
          {shown.feePct
            ? `+ ${shown.feePct}% of ${r(sales)}`
            : "flat, nothing per sale"}
        </p>
        <a
          href={join(shown.name)}
          target="_blank"
          rel="noreferrer"
          className="shrink-0 text-[13px] font-semibold text-blue"
        >
          Choose →
        </a>
      </div>
      <p className="mt-4 text-[12.5px] text-muted sm:mt-6 sm:text-[13px]">
        Card and EFT payment fees are extra on every plan.
      </p>
    </div>
  );
}

function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <ul className="divide-y divide-line border-y border-line">
      {faqs.map((f, i) => (
        <li key={f.q}>
          <button
            onClick={() => setOpen(open === i ? null : i)}
            className="flex w-full items-center justify-between gap-6 py-6 text-left"
            aria-expanded={open === i}
          >
            <span className="text-lg font-medium tracking-tight md:text-xl">
              {f.q}
            </span>
            <span
              className={`grid h-8 w-8 shrink-0 place-items-center rounded-full bg-surface text-lg transition-transform duration-300 ${open === i ? "rotate-45" : ""}`}
            >
              +
            </span>
          </button>
          <AnimatePresence initial={false}>
            {open === i && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="overflow-hidden"
              >
                <p className="max-w-2xl pb-6 leading-relaxed text-muted">
                  {f.a}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </li>
      ))}
    </ul>
  );
}

export default function StorePlans() {
  const [sales, setSales] = useState(15_000);
  const best = cheapest(sales);

  return (
    <section
      id="plans"
      className="mx-auto max-w-[1280px] scroll-mt-20 px-5 pt-16 md:px-8 md:pt-24"
    >
      <h2 className="text-3xl font-semibold tracking-[-0.035em] md:text-4xl">
        Pick a plan.
      </h2>
      <p className="mt-3 max-w-xl leading-relaxed text-muted">
        Start free and pay a small cut when you sell, or pay a flat monthly fee
        once you&apos;re bigger.
      </p>

      <Swipe
        className="mt-7"
        bp="md"
        grid="md:grid-cols-3 md:gap-4"
        item="w-[84%] max-w-[340px]"
        label="Plans"
      >
        {plans.map((p, i) => (
          <FadeUp key={p.id} delay={i * 0.06} className="h-full">
            <PlanCard p={p} best={p.id === best.id} />
          </FadeUp>
        ))}
      </Swipe>
      <FadeUp className="mt-3 md:mt-4">
        <div className="flex flex-col gap-5 rounded-[28px] bg-[#0b0d1a] p-6 text-white md:flex-row md:items-center md:gap-10 md:p-8">
          <div className="min-w-0 flex-1">
            <p className="text-[15px] font-semibold text-white/60">After Pro</p>
            <h3 className="mt-1 text-[28px] font-semibold leading-tight tracking-[-0.03em] md:text-[32px]">
              {customTier.name}. {customTier.line}
            </h3>
            <p className="mt-3 max-w-[620px] text-[15px] leading-relaxed text-white/70">{customTier.pitch}</p>
          </div>
          <div className="shrink-0 md:text-right">
            <p className="text-[15px] font-semibold">{customTier.price}</p>
            <Button href={waLink(customTier.ask)} external variant="light" arrow className="mt-3">
              Talk to us
            </Button>
          </div>
        </div>
      </FadeUp>
      <p className="mt-4 text-[14px] text-muted">
        Opening soon to a first group of sellers. Month to month, no setup fees,
        change plans any time.
      </p>

      <FadeUp className="mt-16 md:mt-24">
        <Calculator sales={sales} setSales={setSales} />
      </FadeUp>

      <div className="mt-20 md:mt-28">
        <h2 className="text-3xl font-semibold tracking-[-0.035em] md:text-4xl">
          On every plan.
        </h2>
        <ul className="mt-7 grid gap-x-8 gap-y-4 sm:grid-cols-2 lg:grid-cols-4">
          {everyPlan.map((f) => (
            <li key={f} className="flex gap-3 text-[15.5px] leading-snug">
              <span className="mt-0.5 shrink-0">
                <Tick on />
              </span>
              {f}
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-20 md:mt-28">
        <h2 className="text-3xl font-semibold tracking-[-0.035em] md:text-4xl">
          Compare plans.
        </h2>
        <ScrollBox>
          <table className="w-full text-[14px] md:text-[15px]">
            <thead className="sticky top-0 z-10 bg-[var(--bg)]">
              <tr className="border-b border-line">
                <th className="py-4 text-left font-medium text-muted" />
                {plans.map((p) => (
                  <th
                    key={p.id}
                    className="w-[19%] py-3 text-center md:w-[18%] md:py-4"
                  >
                    <span className="block text-[15px] font-semibold md:text-[17px]">
                      {p.name}
                    </span>
                    <span className="block whitespace-nowrap text-[11.5px] font-normal text-muted md:text-[13px]">
                      {r(p.monthly)} + {p.feePct}%
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-line">
                <td className="py-3 pr-2 leading-snug md:py-3.5">Products</td>
                {plans.map((p) => (
                  <td
                    key={p.id}
                    className="text-center text-[13px] tabular-nums md:text-[15px]"
                  >
                    {p.products ?? "Unlimited"}
                  </td>
                ))}
              </tr>
              <tr className="border-b border-line">
                <td className="py-3 pr-2 leading-snug md:py-3.5">
                  Staff logins
                </td>
                {plans.map((p) => (
                  <td
                    key={p.id}
                    className="text-center text-[13px] tabular-nums md:text-[15px]"
                  >
                    {p.staff ?? "Unlimited"}
                  </td>
                ))}
              </tr>
              <tr className="border-b border-line">
                <td className="py-3 pr-2 leading-snug md:py-3.5">
                  Discount codes at once
                </td>
                {plans.map((p) => (
                  <td
                    key={p.id}
                    className="text-center text-[13px] tabular-nums md:text-[15px]"
                  >
                    {p.codes ?? "Unlimited"}
                  </td>
                ))}
              </tr>
              {groups.map((g) => (
                <Group key={g.title} title={g.title} rows={g.rows} />
              ))}
            </tbody>
          </table>
        </ScrollBox>
      </div>

      <div className="mt-20 grid gap-10 md:mt-28 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <h2 className="text-3xl font-semibold tracking-[-0.035em] md:text-4xl">
            Questions, answered.
          </h2>
          <p className="mt-3 max-w-xs leading-relaxed text-muted">
            Something else? Ask on WhatsApp. A real person replies.
          </p>
          <div className="mt-6">
            <Button
              href={waLink(
                "Hi Tech2Buddy! I have a question about online stores.",
              )}
              external
              variant="ghost"
              arrow
            >
              WhatsApp us
            </Button>
          </div>
        </div>
        <div className="lg:col-span-8">
          <Faq />
        </div>
      </div>
    </section>
  );
}

/**
 * The comparison table in a box of its own height that scrolls inside, so the page stays short.
 * The plan names stay pinned at the top of the box, and a fade at the bottom shows there's more.
 */
function ScrollBox({ children }: { children: React.ReactNode }) {
  const [end, setEnd] = useState(false);
  return (
    <div className="mt-7">
      <div className="relative">
        <div
          data-lenis-prevent
          onScroll={(e) => {
            const el = e.currentTarget;
            setEnd(el.scrollTop + el.clientHeight >= el.scrollHeight - 8);
          }}
          className="max-h-[55svh] overflow-y-auto border-y border-line md:max-h-[620px]"
        >
          {children}
        </div>
        <div
          aria-hidden
          className={`pointer-events-none absolute inset-x-0 bottom-px h-20 bg-[linear-gradient(transparent,var(--bg))] transition-opacity duration-300 ${end ? "opacity-0" : "opacity-100"}`}
        />
      </div>
      <p
        className={`mt-3 text-center text-[13px] text-muted transition-opacity ${end ? "opacity-0" : ""}`}
      >
        Scroll the table to see every feature
      </p>
    </div>
  );
}

function Group({ title, rows }: { title: string; rows: Feature[] }) {
  return (
    <>
      <tr>
        <th
          colSpan={4}
          className="pb-2 pt-8 text-left text-[13px] font-semibold uppercase tracking-[0.08em] text-muted"
        >
          {title}
        </th>
      </tr>
      {rows.map((f) => (
        <tr key={f} className="border-b border-line">
          <td className="py-3 pr-2 leading-snug md:py-3.5">{featureName[f]}</td>
          {plans.map((p) => (
            <td key={p.id}>
              <Tick on={p.features.includes(f)} />
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}
