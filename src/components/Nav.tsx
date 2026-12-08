"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Lockup } from "./EyeWordmark";
import Button from "./Button";
import { openGuide } from "./Guide";
import { ThemeToggle } from "./Theme";

export const links = [
  { href: "/work", label: "Work" },
  { href: "/services", label: "Services" },
  { href: "/store", label: "Store" },
  { href: "/business", label: "For business" },
  { href: "/about", label: "About" },
];

// The phone menu, grouped by division so people see where things live
const menu = [
  {
    title: "Studio",
    links: [
      { href: "/services", label: "Services & pricing", sub: "Websites, apps and business systems" },
      { href: "/work", label: "Our work", sub: "Projects we've built" },
    ],
  },
  {
    title: "Store",
    links: [
      { href: "/store/shop", label: "Shop", sub: "Chargers, audio and accessories" },
      { href: "/store", label: "Store home", sub: "Featured tech and bulk orders" },
    ],
  },
  {
    title: "For business",
    links: [{ href: "/business", label: "Buy from us", sub: "Quotes, POs, RFQs and tenders" }],
  },
  {
    title: "Company",
    links: [
      { href: "/about", label: "About", sub: "Who we are" },
      { href: "/contact", label: "Contact", sub: "Start a project or ask a question" },
    ],
  },
];

export function Logo({ className = "", tone = "color" }: { className?: string; tone?: "color" | "white" }) {
  // "Tech2Buddy Solutions": the wordmark, with a hairline running into a small spaced-out SOLUTIONS under it
  return (
    <span className={`inline-flex flex-col ${className}`}>
      <Lockup nav size={24} tone={tone} />
      <span className={`mt-[4px] flex items-center gap-2 ${tone === "white" ? "text-white/60" : "text-ink/50"}`}>
        <span className="h-px flex-1 bg-current opacity-50" />
        <span className="mr-[-0.38em] text-[8.5px] font-semibold uppercase leading-none tracking-[0.38em]">Solutions</span>
      </span>
    </span>
  );
}

export default function Nav() {
  const path = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [hover, setHover] = useState<string | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Buddy's corner button steps aside while the phone menu is open
  useEffect(() => {
    document.documentElement.classList.toggle("menu-open", open);
  }, [open]);

  const active = links.find((l) => path === l.href || path.startsWith(l.href + "/"))?.href ?? null;
  const pill = hover ?? active;
  // pages that open on a full-bleed photo: the bar goes white over it until you scroll
  const light = path === "/store" && !scrolled && !open;

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 md:px-5">
      <div className={`mx-auto max-w-[1280px] rounded-2xl transition-all duration-500 ${scrolled || open ? "glass" : ""}`}>
        <nav className="flex h-16 items-center justify-between pl-3 pr-2.5">
          <Link href="/" aria-label="Tech2Buddy Solutions home" onClick={() => setOpen(false)} className="flex h-12 items-center">
            <Logo tone={light ? "white" : "color"} />
          </Link>

          <ul className="hidden items-center gap-1 text-[14px] lg:flex" onMouseLeave={() => setHover(null)}>
            {links.map((l) => (
              <li key={l.href} className="relative" onMouseEnter={() => setHover(l.href)}>
                {pill === l.href && (
                  <motion.span layoutId="nav-pill" className={`absolute inset-0 rounded-full ${light ? "bg-white/15" : "bg-black/[0.05]"}`} transition={{ type: "spring", stiffness: 420, damping: 34 }} />
                )}
                <Link href={l.href} className={`relative block rounded-full px-4 py-2 transition-colors ${light ? (active === l.href ? "text-white" : "text-white/75 hover:text-white") : active === l.href ? "text-ink" : "text-ink/65 hover:text-ink"}`}>
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-2">
            <button type="button" onClick={openGuide} className={`hidden rounded-full px-4 py-2 text-[14px] transition-colors xl:inline-flex ${light ? "text-white/75 hover:bg-white/15 hover:text-white" : "text-ink/65 hover:bg-black/[0.05] hover:text-ink"}`}>
              Not sure? Help me choose
            </button>
            <ThemeToggle className={light ? "bg-white/15 text-white backdrop-blur" : "bg-black/[0.04] text-ink"} />
            <span className="hidden sm:inline-flex">
              <Button href="/contact" size="sm" arrow>
                Start a project
              </Button>
            </span>
            <button
              onClick={() => setOpen((o) => !o)}
              className={`grid h-11 w-11 place-items-center rounded-full transition active:scale-90 lg:hidden ${light ? "bg-white/15 backdrop-blur" : "bg-black/[0.04] text-ink"}`}
              aria-label="Menu"
              aria-expanded={open}
            >
              <span className="relative block h-3 w-4">
                <span className={`absolute left-0 h-[1.5px] w-4 ${light ? "bg-white" : "bg-current"} transition-all duration-300 ${open ? "top-1.5 rotate-45" : "top-0"}`} />
                <span className={`absolute left-0 h-[1.5px] w-4 ${light ? "bg-white" : "bg-current"} transition-all duration-300 ${open ? "top-1.5 -rotate-45" : "top-3"}`} />
              </span>
            </button>
          </div>
        </nav>

        <AnimatePresence initial={false}>
          {open && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.35, ease: [0.2, 0.8, 0.2, 1] }}
              className="overflow-hidden border-t border-line lg:hidden"
            >
              <div data-lenis-prevent className="max-h-[calc(100dvh-6rem)] overflow-y-auto px-3 pb-3">
                {menu.map((g, gi) => (
                  <motion.div key={g.title} initial={{ x: -16, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.05 + gi * 0.05 }} className="pt-4">
                    <p className="px-3 text-[12px] font-semibold uppercase tracking-[0.08em] text-ink/40">{g.title}</p>
                    <ul className="mt-1">
                      {g.links.map((l) => (
                        <li key={l.href}>
                          <Link
                            href={l.href}
                            onClick={() => setOpen(false)}
                            className={`flex items-center justify-between gap-4 rounded-xl px-3 py-2.5 hover:bg-surface ${path === l.href ? "text-blue" : ""}`}
                          >
                            <span>
                              <span className="block text-[19px] font-semibold tracking-tight">{l.label}</span>
                              <span className="block text-[13px] text-muted">{l.sub}</span>
                            </span>
                            <span className="text-ink/25">→</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </motion.div>
                ))}
                <div className="mt-4 grid gap-2 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      openGuide();
                    }}
                    className="flex h-14 items-center justify-center rounded-full bg-surface text-[16px] font-medium"
                  >
                    Not sure? Help me choose
                  </button>
                  <span className="sm:hidden" onClick={() => setOpen(false)}>
                    <Button href="/contact" size="lg" block arrow>
                      Start a project
                    </Button>
                  </span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}
