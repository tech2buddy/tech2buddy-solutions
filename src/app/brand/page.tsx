import type { Metadata } from "next";
import Owl from "@/components/Owl";
import { MarkHero, Meaning, Construction, InUse, Versions } from "@/components/BrandShowcase";
import { colors, buddy } from "@/lib/brand";
import { WordmarkSection } from "@/components/EyeWordmark";

export const metadata: Metadata = {
  title: "Brand",
  description: "The Tech2Buddy mark, Buddy the owl, colours and type.",
  // internal: for the Tech2Buddy team only. Not linked anywhere on the site, and kept out of search engines.
  robots: { index: false, follow: false },
};

const poses: { pose: keyof typeof buddy; name: string; use: string }[] = [
  { pose: "wave", name: "Hello", use: "Welcome, contact, start a project" },
  { pose: "laptop", name: "Build", use: "Studio, services, engineering" },
  { pose: "parcel", name: "Deliver", use: "Store, orders, supply" },
  { pose: "think", name: "Think", use: "FAQs, discovery, planning" },
];

const swatches = [
  { name: "Ink", hex: colors.ink, text: "#fff" },
  { name: "Buddy Blue", hex: colors.blue, text: "#fff" },
  { name: "Beak Amber", hex: colors.amber, text: colors.ink },
  { name: "Surface", hex: colors.surface, text: colors.ink },
  { name: "White", hex: colors.bg, text: colors.ink, border: true },
];

export default function BrandPage() {
  return (
    <div className="pb-32">
      <MarkHero />
      <WordmarkSection />
      <Meaning />
      <Construction />
      <InUse />
      <Versions />

      <section className="mx-auto max-w-[1280px] px-5 pt-28 md:px-8 md:pt-36">
        <p className="eyebrow">The mascot</p>
        <h2 className="h-section mt-4">
          Meet Buddy. <span className="text-muted">The mark&apos;s other half.</span>
        </h2>
        <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted">
          The mark signs our work. Buddy brings it to life: on the site, in campaigns, in the store. Tap him, he likes it.
        </p>
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {poses.map((p) => (
            <div key={p.pose} className="panel flex flex-col p-6">
              <Owl pose={p.pose} className="aspect-[4/5] w-full rounded-2xl bg-[#fff]" sizes="300px" />
              <p className="font-display mt-4 text-xl font-semibold tracking-tight">{p.name}</p>
              <p className="text-[14px] text-muted">{p.use}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto mt-28 grid max-w-[1280px] gap-10 border-t border-line px-5 pt-12 md:grid-cols-12 md:px-8">
        <h2 className="text-2xl font-semibold tracking-tight md:col-span-3">Colour</h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-5 md:col-span-9">
          {swatches.map((s) => (
            <div key={s.name} className={`flex aspect-[3/4] flex-col justify-end rounded-[22px] p-4 ${s.border ? "ring-1 ring-line" : ""}`} style={{ background: s.hex, color: s.text }}>
              <p className="font-semibold">{s.name}</p>
              <p className="font-mono text-[13px] opacity-70">{s.hex}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto mt-16 grid max-w-[1280px] gap-10 border-t border-line px-5 pt-12 md:grid-cols-12 md:px-8">
        <h2 className="text-2xl font-semibold tracking-tight md:col-span-3">Type</h2>
        <div className="grid gap-10 sm:grid-cols-2 md:col-span-9">
          <div>
            <p className="font-display text-8xl font-semibold tracking-[-0.05em]">Aa</p>
            <p className="mt-3 font-semibold">Bricolage Grotesque</p>
            <p className="text-muted">The wordmark and every headline. Semibold, tight tracking, optical sizing on.</p>
          </div>
          <div>
            <p className="text-8xl font-medium tracking-[-0.04em]">Aa</p>
            <p className="mt-3 font-semibold">Geist</p>
            <p className="text-muted">Body copy, buttons and UI. Quiet, so the headlines can speak. Geist Mono for codes and numbers.</p>
          </div>
        </div>
      </section>
    </div>
  );
}
