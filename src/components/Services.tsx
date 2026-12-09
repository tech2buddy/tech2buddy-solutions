import { PageIntro } from "./PageTag";
import { BuildPipeline } from "./Visuals";
import { RevealLines, FadeUp } from "./Reveal";
import Button from "./Button";
import Swipe from "./Swipe";
import { offers } from "@/lib/pricing";

const services = [
  { title: "Websites", body: "Fast sites that work well on phones and turn visitors into customers. Bookings, payments and WhatsApp built in.", tags: ["Company sites", "E-commerce", "Landing pages"] },
  { title: "Web apps & portals", body: "Customer portals, dashboards and online platforms. Secure, and ready to grow with you.", tags: ["SaaS", "Portals", "Dashboards"] },
  { title: "Mobile apps", body: "iPhone and Android apps that look great and just work.", tags: ["iOS", "Android", "Cross-platform"] },
  { title: "Business systems", body: "Swap spreadsheets and paperwork for tools that fit the way you already work.", tags: ["Stock & orders", "Quotes & invoicing", "Automation"] },
];

export default function Services() {
  return (
    <section id="services" className="mx-auto max-w-[1280px] px-5 pt-24 md:px-8 md:pt-28">
      <PageIntro
        page="services"
        title="Everything you need,"
        muted="under one roof."
        sub="Websites, apps and business systems. One team designs them, builds them and looks after them."
        action={
          <Button href="/contact" arrow>
            Start a project
          </Button>
        }
      />

      <div className="mt-6 grid grid-cols-1 gap-3 md:mt-8 md:gap-4 lg:grid-cols-3">
        {/* Feature tile */}
        <FadeUp className="h-full min-w-0">
          {/* phones: stacked · tablets: words left, pipeline right · desktop: tall tile */}
          <div className="panel relative flex h-full flex-col overflow-hidden p-6 sm:grid sm:grid-cols-2 sm:items-center sm:gap-8 md:p-10 lg:flex lg:min-h-[520px] lg:gap-0">
            <div>
              <p className="eyebrow">Studio</p>
              <h3 className="mt-3 text-[26px] font-semibold leading-tight tracking-[-0.035em] md:text-4xl">From idea to launch, and beyond.</h3>
              <p className="mt-4 text-muted">
                The same small team plans, designs, builds and supports your project. Nobody passes you along, and nobody passes the blame.
              </p>
            </div>
            <BuildPipeline className="mt-auto min-w-0 pt-7 sm:mt-0 sm:pt-0 lg:mt-auto lg:pt-10" />
          </div>
        </FadeUp>

        <Swipe bp="sm" className="lg:col-span-2" grid="sm:grid-cols-2 sm:gap-4" item="w-[80%] max-w-[320px]" label="What we build">
        {services.map((s, i) => (
          <FadeUp key={s.title} delay={(i % 2) * 0.08} className="h-full">
            <div className="panel group flex h-full flex-col p-6 transition-colors duration-300 hover:bg-[#eef1fb] md:p-8">
              <div className="flex items-baseline gap-3 md:block">
                <span className="text-[13px] font-medium text-muted">0{i + 1}</span>
                <h3 className="text-[22px] font-semibold tracking-[-0.03em] md:mt-10 md:text-2xl">{s.title}</h3>
              </div>
              <p className="mt-2 text-[15px] leading-relaxed text-muted md:text-base">{s.body}</p>
              <ul className="mt-4 flex flex-wrap gap-1.5 md:mt-6">
                {s.tags.map((t) => (
                  <li key={t} className="rounded-full bg-white px-3 py-1 text-[13px] text-ink/70">
                    {t}
                  </li>
                ))}
              </ul>
            </div>
          </FadeUp>
        ))}
        </Swipe>
      </div>

      <Pricing />
    </section>
  );
}

/** "Starting from" prices: serious buyers qualify themselves before they call. */
function Pricing() {
  const shown = offers.slice(0, 5);
  return (
    <div id="pricing" className="mt-24 scroll-mt-28 md:mt-36">
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div className="max-w-2xl">
          <p className="eyebrow">Pricing</p>
          <h2 className="h-section mt-4">
            <RevealLines lines={["Clear prices.", <span key="2" className="text-muted">Fixed before we start.</span>]} />
          </h2>
        </div>
        <p className="max-w-sm text-muted">After a short call, you get a fixed quote that lists every item. The prices below are real starting points.</p>
      </div>
      <Swipe className="mt-8 md:mt-12" bp="md" grid="md:grid-cols-2 md:gap-4 lg:grid-cols-5" item="w-[76%] max-w-[300px]" label="Prices">
        {shown.map((o, i) => (
          <FadeUp key={o.type} delay={i * 0.05} className="h-full">
            <div className={`flex h-full flex-col rounded-[28px] p-6 ${o.unit ? "bg-ink text-white" : "card"}`}>
              <p className={`text-[14px] font-medium ${o.unit ? "text-white/60" : "text-muted"}`}>{o.type}</p>
              <p className="mt-6 text-[12px] uppercase tracking-[0.08em] opacity-50">From</p>
              <p className="font-display text-[32px] font-semibold leading-none tracking-[-0.03em]">
                {o.from}
                {o.unit && <span className="text-base font-medium opacity-60">{o.unit}</span>}
              </p>
              <p className={`mt-2 text-[13px] ${o.unit ? "text-white/60" : "text-muted"}`}>{o.unit ? "Billed monthly" : `Typically ${o.duration}`}</p>
              <ul className={`mt-6 space-y-2 border-t pt-5 text-[14px] ${o.unit ? "border-white/15 text-white/80" : "border-line text-ink/80"}`}>
                {o.includes.map((t) => (
                  <li key={t} className="flex gap-2">
                    <span className={o.unit ? "text-[#7ea0ff]" : "text-blue"}>✓</span>
                    {t}
                  </li>
                ))}
              </ul>
            </div>
          </FadeUp>
        ))}
      </Swipe>
      <div className="mt-6 flex flex-col items-start justify-between gap-4 rounded-[28px] bg-surface p-6 sm:flex-row sm:items-center">
        <p className="text-[15px] text-muted">
          <span className="font-medium text-ink">If VAT applies, it&apos;s added on top.</span> You pay half to start and half at launch, or in stages for bigger projects.
        </p>
        <Button href="/contact" arrow>
          Get a fixed quote
        </Button>
      </div>
    </div>
  );
}
