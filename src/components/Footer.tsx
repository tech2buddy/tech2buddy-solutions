"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { EyeWordmark, wordmark } from "./EyeWordmark";
import { site, waLink } from "@/lib/site";

const columns = [
  {
    title: "Studio",
    links: [
      { label: "Work", href: "/work" },
      { label: "Services", href: "/services" },
      { label: "Pricing", href: "/services#pricing" },
      { label: "How we work", href: "/services#process" },
    ],
  },
  {
    title: "Business",
    links: [
      { label: "For business", href: "/business" },
      { label: "Request a proposal", href: "/contact" },
      { label: "Store", href: "/store" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", href: "/about" },
      { label: "Brand", href: "/brand" },
      { label: "Partners & investors", href: "/about" },
    ],
  },
];

function FooterLink({ href, children }: { href: string; children: React.ReactNode }) {
  const external = href.startsWith("http") || href.startsWith("mailto:");
  const cls = "group relative inline-flex items-center gap-1 py-1.5 text-ink/60 sm:py-0 transition-colors duration-300 hover:text-ink";
  const inner = (
    <>
      <span className="relative">
        {children}
        <span className="absolute -bottom-0.5 left-0 h-px w-full origin-right scale-x-0 bg-ink transition-transform duration-500 ease-[cubic-bezier(.65,0,.35,1)] group-hover:origin-left group-hover:scale-x-100" />
      </span>
    </>
  );
  return external ? (
    <a href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noreferrer" className={cls}>
      {inner}
    </a>
  ) : (
    <Link href={href} className={cls}>
      {inner}
    </Link>
  );
}

export default function Footer() {
  const reduce = useReducedMotion();
  return (
    <footer className="relative overflow-hidden bg-surface">
      <div className="mx-auto max-w-[1280px] px-5 pt-20 md:px-8 md:pt-24">
        <div className="grid gap-14 lg:grid-cols-12">
          {/* Statement + status */}
          <div className="lg:col-span-5">
            <p className="font-display text-[28px] font-semibold leading-[1.1] tracking-[-0.035em] md:text-[34px]">
              Software for South African business.
              <span className="text-muted"> Tech for everyone else.</span>
            </p>
            <a
              href={`mailto:${site.email}`}
              className="group mt-8 inline-flex max-w-full items-center gap-3 font-display text-[clamp(1.2rem,6vw,1.5rem)] font-semibold tracking-[-0.03em] md:text-[28px]"
            >
              <span className="relative min-w-0 break-all">
                {site.email}
                <span className="absolute -bottom-1 left-0 h-[2px] w-full origin-left bg-blue transition-transform duration-500 ease-[cubic-bezier(.65,0,.35,1)] group-hover:scale-x-0 group-hover:origin-right" />
              </span>
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-ink text-base text-white transition-all duration-500 group-hover:-rotate-45 group-hover:bg-blue">→</span>
            </a>
          </div>

          {/* Links */}
          <div className="grid grid-cols-2 gap-10 text-[15px] sm:grid-cols-4 lg:col-span-7">
            {columns.map((c) => (
              <div key={c.title}>
                <p className="text-[13px] font-semibold text-ink">{c.title}</p>
                <ul className="mt-4 space-y-1 sm:mt-5 sm:space-y-3">
                  {c.links.map((l) => (
                    <li key={l.label}>
                      <FooterLink href={l.href}>{l.label}</FooterLink>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            <div>
              <p className="text-[13px] font-semibold text-ink">Contact</p>
              <ul className="mt-4 space-y-1 sm:mt-5 sm:space-y-3">
                <li>
                  <FooterLink href={waLink("Hi Tech2Buddy!")}>WhatsApp</FooterLink>
                </li>
                <li>
                  <FooterLink href={`mailto:${site.email}`}>Email</FooterLink>
                </li>
                <li className="py-1.5 text-ink/60 sm:py-0">{site.location}</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Signature: the full-width owl-eye wordmark rises in, and its dd watch you.
          Sized from the container width (cqw) so it always fits edge to edge, at any screen size. */}
      <div className="@container mx-auto mt-20 max-w-[1280px] overflow-hidden px-5 md:mt-28 md:px-8">
        <motion.div
          initial={reduce ? false : { y: "60%", opacity: 0 }}
          whileInView={{ y: "0%", opacity: 1 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 1.1, ease: [0.2, 0.8, 0.2, 1] }}
        >
          <EyeWordmark s={wordmark} className="pb-[0.2em] text-[18.6cqw] text-ink md:text-[19.4cqw]" tracking="-0.055em" />
        </motion.div>
      </div>

      <div className="mx-auto mt-6 flex max-w-[1280px] flex-col justify-between gap-3 border-t border-line px-5 py-6 text-[13px] text-muted sm:flex-row sm:items-center md:px-8 sm:pr-24 md:pr-28">
        <span>© 2026 Tech2Buddy. Designed and engineered in South Africa.</span>
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" })}
          className="group inline-flex items-center gap-2 self-start font-medium text-ink/70 transition-colors hover:text-ink sm:self-auto"
        >
          Back to top
          <span className="grid h-10 w-10 place-items-center rounded-full bg-white shadow-[0_0_0_1px_var(--line)] transition-transform duration-500 ease-[cubic-bezier(.34,1.56,.64,1)] group-hover:-translate-y-1">↑</span>
        </button>
      </div>
    </footer>
  );
}
