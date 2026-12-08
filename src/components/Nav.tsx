"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Lockup } from "./EyeWordmark";
import Button from "./Button";

export const links = [
  { href: "/work", label: "Work" },
  { href: "/services", label: "Services" },
  { href: "/store", label: "Store" },
  { href: "/business", label: "For business" },
  { href: "/about", label: "About" },
];

export function Logo({ className = "", tone = "color" }: { className?: string; tone?: "color" | "white" }) {
  return <Lockup nav size={26} className={className} tone={tone} />;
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

  const active = links.find((l) => path === l.href || path.startsWith(l.href + "/"))?.href ?? null;
  const pill = hover ?? active;

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 md:px-5">
      <div className={`mx-auto max-w-[1280px] rounded-2xl transition-all duration-500 ${scrolled || open ? "glass" : ""}`}>
        <nav className="flex h-16 items-center justify-between pl-3 pr-2.5">
          <Link href="/" aria-label="Tech2Buddy home" onClick={() => setOpen(false)} className="flex h-12 items-center">
            <Logo />
          </Link>

          <ul className="hidden items-center gap-1 text-[14px] lg:flex" onMouseLeave={() => setHover(null)}>
            {links.map((l) => (
              <li key={l.href} className="relative" onMouseEnter={() => setHover(l.href)}>
                {pill === l.href && (
                  <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-full bg-black/[0.05]" transition={{ type: "spring", stiffness: 420, damping: 34 }} />
                )}
                <Link href={l.href} className={`relative block rounded-full px-4 py-2 transition-colors ${active === l.href ? "text-ink" : "text-ink/65 hover:text-ink"}`}>
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-2">
            <span className="hidden sm:inline-flex">
              <Button href="/contact" size="sm" arrow>
                Start a project
              </Button>
            </span>
            <button
              onClick={() => setOpen((o) => !o)}
              className="grid h-11 w-11 place-items-center rounded-full bg-black/[0.04] transition active:scale-90 lg:hidden"
              aria-label="Menu"
              aria-expanded={open}
            >
              <span className="relative block h-3 w-4">
                <span className={`absolute left-0 h-[1.5px] w-4 bg-ink transition-all duration-300 ${open ? "top-1.5 rotate-45" : "top-0"}`} />
                <span className={`absolute left-0 h-[1.5px] w-4 bg-ink transition-all duration-300 ${open ? "top-1.5 -rotate-45" : "top-3"}`} />
              </span>
            </button>
          </div>
        </nav>

        <AnimatePresence initial={false}>
          {open && (
            <motion.ul
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.35, ease: [0.2, 0.8, 0.2, 1] }}
              className="flex flex-col gap-1 overflow-hidden border-t border-line px-3 lg:hidden"
            >
              {[...links, { href: "/contact", label: "Contact" }].map((l, i) => (
                <motion.li key={l.href} initial={{ x: -16, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.05 + i * 0.05 }} className={i === 0 ? "pt-3" : ""}>
                  <Link
                    href={l.href}
                    onClick={() => setOpen(false)}
                    className={`flex items-center justify-between rounded-xl px-3 py-3 text-2xl font-semibold tracking-tight hover:bg-surface ${path === l.href ? "text-blue" : ""}`}
                  >
                    {l.label}
                    <span className="text-ink/25">→</span>
                  </Link>
                </motion.li>
              ))}
              <li className="pb-3 pt-2 sm:hidden" onClick={() => setOpen(false)}>
                <Button href="/contact" size="lg" block arrow>
                  Start a project
                </Button>
              </li>
            </motion.ul>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}
