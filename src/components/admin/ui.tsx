"use client";

import Image from "next/image";
import Link from "next/link";
import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { fulfilmentLabel, paymentLabel } from "@/lib/admin/store";
import { parseRand } from "@/lib/money";
import type { Order } from "@/lib/admin/types";
import { Logo } from "@/components/Nav";
import StoreMark from "./StoreMark";
import { ThemeToggle } from "@/components/Theme";

/** Small building blocks shared by every admin screen. Plain and compact on purpose. */

/** Where the logo leads. The seller admin by default; HQ uses the same parts with its own home. */
export const HomeLink = createContext<{ href: string; label: string; client?: boolean }>({ href: "/admin", label: "Admin home", client: true });

/**
 * A screen. On phones it gets its own top bar, like a native app: back arrow on the left,
 * the title appearing once the big one scrolls away, one action on the right, and an
 * optional bar pinned to the bottom for the main thing to do on this screen.
 */
export function Page({
  title,
  short,
  sub,
  back,
  actions,
  phoneAction,
  phoneBar,
  home = false,
  children,
}: {
  title: React.ReactNode;
  /** Plain title for the phone top bar when `title` isn't plain text. */
  short?: string;
  sub?: React.ReactNode;
  /** `narrow`: only on phones and tablets, where the page shows one part at a time. */
  back?: { href: string; label: string; narrow?: boolean };
  actions?: React.ReactNode;
  /** One small action for the phone top bar; when given, `actions` only show on computers. */
  phoneAction?: React.ReactNode;
  /** The main action(s), pinned to the bottom of the screen on phones. */
  phoneBar?: React.ReactNode;
  /** Home: the logo and theme switch sit in the phone top bar. */
  home?: boolean;
  children: React.ReactNode;
}) {
  const homeLink = useContext(HomeLink);
  const head = useRef<HTMLHeadingElement>(null);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const el = head.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => setScrolled(!e.isIntersecting),
      { rootMargin: "-48px 0px 0px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const barTitle = short ?? (typeof title === "string" ? title : "");

  return (
    <>
      <header
        className={`sticky top-0 z-30 grid h-12 ${back ? "grid-cols-[1fr_auto_1fr]" : "grid-cols-[minmax(0,1fr)_auto_auto]"} items-center gap-2 px-2 transition-[background,box-shadow] md:hidden print:hidden ${
          scrolled
            ? "bg-surface/75 shadow-[0_0.5px_0_var(--line)] backdrop-blur-xl backdrop-saturate-150"
            : "bg-surface"
        }`}
      >
        <div className="flex min-w-0 items-center">
          {back ? (
            <Link
              href={back.href}
              className="flex h-10 min-w-0 items-center gap-0.5 rounded-lg pl-0.5 pr-2 text-[15px] font-medium text-ink active:opacity-60"
              aria-label={`Back to ${back.label}`}
            >
              <svg
                viewBox="0 0 16 16"
                className="h-5 w-5 shrink-0"
                fill="none"
                aria-hidden
              >
                <path
                  d="M10 3 5 8l5 5"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span className="truncate">{back.label}</span>
            </Link>
          ) : (
            <Link
              href={homeLink.href}
              aria-label={homeLink.label}
              className="flex min-w-0 items-center pl-2"
            >
              {homeLink.client ? <StoreMark size={18} /> : <Logo size={20} />}
            </Link>
          )}
        </div>
        {/* on inner screens the logo sits in the middle, and gives way to the title once you scroll */}
        <div className="relative grid place-items-center">
          {back && (
            <Link
              href={homeLink.href}
              aria-label={homeLink.label}
              tabIndex={scrolled ? -1 : 0}
              className={`col-start-1 row-start-1 max-w-[46vw] transition-opacity duration-200 ${scrolled ? "pointer-events-none opacity-0" : "opacity-100"}`}
            >
              {homeLink.client ? <StoreMark size={15} /> : <Logo size={17} />}
            </Link>
          )}
          {back && (
            <p
              className={`col-start-1 row-start-1 max-w-[46vw] truncate text-center text-[15px] font-semibold transition-opacity duration-200 ${scrolled ? "opacity-100" : "opacity-0"}`}
              aria-hidden
            >
              {barTitle}
            </p>
          )}
        </div>
        <div className="flex items-center justify-end gap-1">
          {home ? (
            <>
              <button
                type="button"
                aria-label="Search"
                onClick={() => window.dispatchEvent(new Event("admin-search"))}
                className="grid h-10 w-10 place-items-center rounded-full text-ink/70 active:bg-black/[0.06]"
              >
                <svg viewBox="0 0 24 24" className="h-[21px] w-[21px]" fill="none" aria-hidden>
                  <path d="M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13Zm4.6-1.9L20 20" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
                </svg>
              </button>
              <ThemeToggle className="!h-10 !w-10 text-ink/70" />
            </>
          ) : (
            phoneAction
          )}
        </div>
      </header>

      <div
        className={`admin-page mx-auto w-full max-w-[1120px] px-4 pt-3 md:px-8 md:pb-8 md:pt-8 ${phoneBar ? "pb-[calc(var(--tabbar)+6rem)]" : "pb-[calc(var(--tabbar)+1rem)]"}`}
      >
        {back && (
          <Link
            href={back.href}
            className={`-ml-1 mb-2 hidden h-8 items-center gap-1 rounded-lg px-1 text-[13px] font-medium text-muted transition hover:text-ink md:inline-flex ${back.narrow ? "lg:!hidden" : ""}`}
          >
            <svg
              viewBox="0 0 16 16"
              className="h-3.5 w-3.5"
              fill="none"
              aria-hidden
            >
              <path
                d="M10 3.5 5.5 8l4.5 4.5"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            {back.label}
          </Link>
        )}
        <div className="mb-4 flex flex-wrap items-end justify-between gap-x-4 gap-y-3 md:mb-5">
          <div className="min-w-0">
            <h1
              ref={head}
              className="font-display text-[30px] font-bold leading-[1.1] tracking-[-0.025em] md:text-[32px]"
            >
              {title}
            </h1>
            {sub && (
              <p className="mt-1 text-[14px] leading-snug text-muted">{sub}</p>
            )}
          </div>
          {actions && (
            <div
              className={`flex-wrap items-center gap-2 ${phoneAction ? "hidden md:flex" : "flex"}`}
            >
              {actions}
            </div>
          )}
        </div>
        {children}
      </div>

      {phoneBar && (
        <div className="fixed inset-x-0 bottom-0 z-40 flex gap-2 border-t border-line bg-surface/75 px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] backdrop-blur-xl backdrop-saturate-150 md:hidden print:hidden [&>*]:h-12 [&>*]:flex-1 [&>*]:text-[16px]">
          {phoneBar}
        </div>
      )}
    </>
  );
}

/** A round icon button for the phone top bar (e.g. "+" to add). */
export function BarIcon({
  label,
  href,
  onClick,
  d,
}: {
  label: string;
  href?: string;
  onClick?: () => void;
  d: string;
}) {
  const cls =
    "grid h-10 w-10 place-items-center rounded-full text-ink active:bg-black/[0.06] dark:active:bg-white/10";
  const icon = (
    <svg
      viewBox="0 0 24 24"
      className="h-[22px] w-[22px]"
      fill="none"
      aria-hidden
    >
      <path
        d={d}
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
  return href ? (
    <Link href={href} className={cls} aria-label={label}>
      {icon}
    </Link>
  ) : (
    <button type="button" className={cls} aria-label={label} onClick={onClick}>
      {icon}
    </button>
  );
}
export const plus = "M12 5v14M5 12h14";
export const download = "M12 4v11m0 0-4.5-4.5M12 15l4.5-4.5M5 19h14";

/** "…" in the phone top bar: opens a sheet of actions from the bottom, like the Shopify app. */
export function ActionSheet({
  items,
}: {
  items: { label: string; onClick: () => void; danger?: boolean }[];
}) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);
  if (!items.length) return null;
  return (
    <>
      <BarIcon
        label="More actions"
        onClick={() => setOpen(true)}
        d="M6 12h.01M12 12h.01M18 12h.01"
      />
      {open &&
        createPortal(
          <div
            className="admin-fade fixed inset-0 z-[60] bg-black/40"
            onClick={() => setOpen(false)}
          >
            <div
              role="menu"
              className="admin-sheet absolute inset-x-0 bottom-0 rounded-t-[28px] bg-white px-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-2 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div
                className="mx-auto mb-2 h-1 w-10 rounded-full bg-black/15 dark:bg-white/20"
                aria-hidden
              />
              {items.map((it) => (
                <button
                  key={it.label}
                  type="button"
                  role="menuitem"
                  onClick={() => (setOpen(false), it.onClick())}
                  className={`flex h-12 w-full items-center rounded-xl px-3 text-left text-[16px] font-medium active:bg-surface ${it.danger ? "text-[#c4211a] dark:text-[#ff8a80]" : ""}`}
                >
                  {it.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="mt-1 h-12 w-full rounded-xl bg-surface text-[16px] font-semibold active:opacity-70"
              >
                Cancel
              </button>
            </div>
          </div>,
          document.querySelector(".admin-root") ?? document.body,
        )}
    </>
  );
}

export function Card({
  title,
  action,
  children,
  className = "",
  flush = false,
}: {
  title?: React.ReactNode;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  flush?: boolean;
}) {
  return (
    <section
      className={`a-card rounded-[20px] ${flush ? "overflow-hidden" : "p-4 md:p-5"} ${className}`}
    >
      {(title || action) && (
        <div
          className={`mb-3 flex min-h-7 items-center justify-between gap-3 ${flush ? "px-4 pt-4 md:px-5" : ""}`}
        >
          {title && <h2 className="text-[15px] font-semibold">{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

type BtnVariant = "primary" | "secondary" | "danger" | "ghost";
const btn: Record<BtnVariant, string> = {
  primary:
    "bg-ink text-white hover:bg-ink/90 dark:!bg-[#f5f5f7] dark:!text-[#1d1d1f] dark:hover:!bg-white",
  secondary:
    "bg-black/[0.06] text-ink hover:bg-black/[0.09] dark:bg-white/[0.12] dark:hover:bg-white/[0.17]",
  danger:
    "bg-black/[0.06] text-[#d70015] hover:bg-[#fdecec] dark:bg-white/[0.12] dark:text-[#ff6961]",
  ghost: "text-ink hover:bg-black/[0.05] dark:hover:bg-white/[0.08]",
};

/** 40px tall on phones (easier to tap), 36px on computers. */
export function Btn({
  variant = "secondary",
  href,
  className = "",
  children,
  ...rest
}: {
  variant?: BtnVariant;
  href?: string;
  className?: string;
  children: React.ReactNode;
} & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const cls = `a-press inline-flex h-10 select-none items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-4 text-[14px] font-semibold disabled:pointer-events-none disabled:opacity-40 md:h-9 md:px-3.5 md:text-[13.5px] ${btn[variant]} ${className}`;
  if (href)
    return (
      <Link href={href} className={cls}>
        {children}
      </Link>
    );
  return (
    <button type="button" className={cls} {...rest}>
      {children}
    </button>
  );
}

type Tone = "green" | "amber" | "blue" | "grey" | "red";
const tones: Record<Tone, string> = {
  green: "bg-[#e3f5ea] text-[#0b6b3a] dark:bg-[#34d399]/15 dark:text-[#6ee7b7]",
  amber: "bg-[#fff1d6] text-[#8a5300] dark:bg-[#fbbf72]/15 dark:text-[#fcd34d]",
  blue: "bg-[#e8eeff] text-[#2442c4] dark:bg-[#2f5bff]/20 dark:text-[#a9bcff]",
  grey: "bg-black/[0.06] text-ink/70 dark:bg-white/10 dark:text-white/70",
  red: "bg-[#fdecec] text-[#b42318] dark:bg-[#ff8a80]/15 dark:text-[#ffb4ab]",
};

export function Pill({
  tone = "grey",
  children,
}: {
  tone?: Tone;
  children: React.ReactNode;
}) {
  return (
    <span
      className={`inline-flex h-6 items-center whitespace-nowrap rounded-full px-2.5 text-[12px] font-medium ${tones[tone]}`}
    >
      {children}
    </span>
  );
}

export function PaymentPill({ o }: { o: Order }) {
  const tone: Tone =
    o.payment === "paid"
      ? "green"
      : o.payment === "pending" || o.payment === "partially_paid"
        ? "amber"
        : o.payment === "voided"
          ? "grey"
          : "red";
  return <Pill tone={tone}>{paymentLabel[o.payment]}</Pill>;
}

export function FulfilPill({ o }: { o: Order }) {
  if (o.status === "cancelled") return <Pill tone="grey">Cancelled</Pill>;
  const tone: Tone =
    o.fulfilment === "unfulfilled"
      ? "amber"
      : o.fulfilment === "ready" || o.fulfilment === "shipped"
        ? "blue"
        : "grey";
  return <Pill tone={tone}>{fulfilmentLabel[o.fulfilment]}</Pill>;
}

/** 16px text on phones so iPhones don't zoom in when a field is tapped. */
export const inputCls =
  "h-11 w-full rounded-xl bg-black/[0.045] px-3 text-[16px] text-ink outline-none transition placeholder:text-ink/40 hover:bg-black/[0.07] focus:bg-white focus:shadow-[0_0_0_2px_var(--blue)] disabled:opacity-60 md:h-10 md:text-[14px] dark:bg-white/[0.08] dark:placeholder:text-white/35 dark:hover:bg-white/[0.11] dark:focus:bg-white/[0.08]";

export function Field({
  label,
  hint,
  children,
  className = "",
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1.5 block text-[13px] font-medium">{label}</span>
      {children}
      {hint && (
        <span className="mt-1 block text-[12px] leading-snug text-muted">
          {hint}
        </span>
      )}
    </label>
  );
}

/** A dialog: a sheet from the bottom on phones, centred on computers. Locks the page behind it. */
export function Modal({
  open,
  onClose,
  title,
  children,
  footer,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);
  if (!open) return null;
  // drawn at the top of the admin so it covers the whole screen, whatever page it opens from
  return createPortal(
    <div
      className="admin-fade fixed inset-0 z-[60] flex items-end justify-center bg-black/40 sm:items-center sm:p-6"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="admin-sheet flex max-h-[88dvh] w-full max-w-[520px] flex-col rounded-t-[28px] bg-white shadow-2xl sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="mx-auto mt-2 h-1 w-10 shrink-0 rounded-full bg-black/15 sm:hidden dark:bg-white/20"
          aria-hidden
        />
        <div className="flex shrink-0 items-center justify-between px-5 pb-2 pt-3 sm:pt-5">
          <h2 className="text-[17px] font-semibold">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="grid h-9 w-9 place-items-center rounded-full text-muted transition hover:bg-black/[0.05] hover:text-ink"
          >
            <svg
              viewBox="0 0 16 16"
              className="h-4 w-4"
              fill="none"
              aria-hidden
            >
              <path
                d="m4 4 8 8M12 4l-8 8"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-2">
          {children}
        </div>
        {footer && (
          <div className="flex shrink-0 flex-wrap justify-end gap-2 border-t border-line px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3">
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.querySelector(".admin-root") ?? document.body,
  );
}

/** A small dropdown of actions (e.g. Print → Packing slip / Invoice). */
export function Menu({
  label,
  items,
}: {
  label: React.ReactNode;
  items: { label: string; onClick: () => void; danger?: boolean }[];
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) =>
      !ref.current?.contains(e.target as Node) && setOpen(false);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", close);
    window.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", close);
      window.removeEventListener("keydown", esc);
    };
  }, [open]);
  return (
    <div className="relative" ref={ref}>
      <Btn
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="menu"
      >
        {label}
        <svg
          viewBox="0 0 16 16"
          className={`h-3.5 w-3.5 transition ${open ? "rotate-180" : ""}`}
          fill="none"
          aria-hidden
        >
          <path
            d="m4 6 4 4 4-4"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </Btn>
      {open && (
        <div
          role="menu"
          className="admin-fade absolute right-0 z-40 mt-1.5 min-w-[180px] rounded-xl bg-white p-1 shadow-[0_0_0_1px_var(--line),0_12px_32px_rgba(0,0,0,0.12)]"
        >
          {items.map((it) => (
            <button
              key={it.label}
              type="button"
              role="menuitem"
              onClick={() => (setOpen(false), it.onClick())}
              className={`flex h-10 w-full items-center whitespace-nowrap rounded-lg px-3 text-left text-[14px] font-medium transition hover:bg-black/[0.05] dark:hover:bg-white/[0.08] md:h-9 ${it.danger ? "text-[#c4211a] dark:text-[#ff8a80]" : ""}`}
            >
              {it.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function Stat({
  label,
  value,
  sub,
  delta,
  href,
}: {
  label: string;
  value: React.ReactNode;
  sub?: React.ReactNode;
  delta?: number;
  href?: string;
}) {
  const body = (
    <>
      <p className="text-[13px] text-muted">{label}</p>
      <p className="mt-1 font-display text-[24px] font-semibold tracking-[-0.02em] tabular-nums md:text-[28px]">
        {typeof value === "string" || typeof value === "number" ? (
          <Roll text={String(value)} />
        ) : (
          value
        )}
      </p>
      <p className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-[12.5px] text-muted">
        {delta !== undefined && Number.isFinite(delta) && (
          <span
            className={`font-semibold ${delta >= 0 ? "text-[#0b6b3a] dark:text-[#6ee7b7]" : "text-[#b42318] dark:text-[#ffb4ab]"}`}
          >
            {delta >= 0 ? "↑" : "↓"} {Math.abs(Math.round(delta))}%
          </span>
        )}
        {sub}
      </p>
    </>
  );
  const cls = "a-card block min-w-0 rounded-[20px] p-4 md:p-5";
  return href ? (
    <Link href={href} className={`${cls} a-press a-lift`}>
      {body}
    </Link>
  ) : (
    <div className={cls}>{body}</div>
  );
}

/**
 * A list that scrolls inside its card when it's longer than the screen, so the card's
 * header (tabs, search) stays in view. By default it fills the room left on screen;
 * pass `max` for a fixed height instead. Short lists just show in full.
 */
export function ScrollArea({
  children,
  max,
  className = "",
}: {
  children: React.ReactNode;
  max?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [h, setH] = useState<number | undefined>(max);
  useLayoutEffect(() => {
    if (max) return;
    const fit = () => {
      const el = ref.current;
      if (!el) return;
      // fill exactly the room left, so only the list scrolls and the page itself stays put
      const r = el.getBoundingClientRect();
      const top = r.top + window.scrollY;
      // what sits below the list: the rest of its card, then the page's bottom padding
      const card = el.closest("section") ?? el;
      const page = el.closest<HTMLElement>(".admin-page");
      const after = card.getBoundingClientRect().bottom - r.bottom + (page ? parseFloat(getComputedStyle(page).paddingBottom) : 16);
      setH(Math.max(320, Math.floor(window.innerHeight - top - after)));
    };
    fit();
    window.addEventListener("resize", fit);
    // the header above can grow (e.g. the bulk-select row), so watch the card
    const ro = new ResizeObserver(fit);
    if (ref.current?.parentElement) ro.observe(ref.current.parentElement);
    return () => {
      window.removeEventListener("resize", fit);
      ro.disconnect();
    };
  }, [max]);
  return (
    <div
      ref={ref}
      className={`a-scroll overflow-y-auto overscroll-contain ${className}`}
      style={{ maxHeight: h }}
    >
      {children}
    </div>
  );
}

/** An iOS-style on/off switch with its label (the whole row is tappable). */
export function Switch({ checked, onChange, label, hint }: { checked: boolean; onChange: (v: boolean) => void; label: string; hint?: string }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-4">
      <span className="min-w-0">
        <span className="block text-[14px] font-medium">{label}</span>
        {hint && <span className="mt-0.5 block text-[12.5px] text-muted">{hint}</span>}
      </span>
      <span className="relative inline-flex shrink-0">
        <input type="checkbox" role="switch" className="peer sr-only" checked={checked} onChange={(e) => onChange(e.target.checked)} />
        <span className="h-[31px] w-[51px] rounded-full bg-black/[0.12] transition-colors duration-300 peer-checked:bg-[#34c759] peer-focus-visible:shadow-[0_0_0_2px_var(--blue)] dark:bg-white/[0.16] dark:peer-checked:bg-[#30d158]" />
        <span className="absolute left-[2px] top-[2px] h-[27px] w-[27px] rounded-full bg-[#fff] shadow-[0_3px_8px_rgba(0,0,0,0.15),0_1px_1px_rgba(0,0,0,0.16)] transition-transform duration-300 [transition-timing-function:cubic-bezier(0.32,0.72,0,1)] peer-checked:translate-x-5" />
      </span>
    </label>
  );
}

/** The iOS "›" at the end of a row you can open. */
export function Chevron({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 8 14"
      className={`ml-auto h-3 w-2 shrink-0 text-ink/25 ${className}`}
      fill="none"
      aria-hidden
    >
      <path
        d="m1.5 1.5 5 5.5-5 5.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Text whose characters roll up into place; when the value changes, only the changed characters move. */
export function Roll({ text }: { text: string }) {
  return (
    <span className="inline-flex">
      <span className="sr-only">{text}</span>
      {[...text].map((c, i) => (
        <span
          key={`${i}${c}`}
          aria-hidden
          className="a-digit"
          style={{ animationDelay: `${i * 30}ms` }}
        >
          {c}
        </span>
      ))}
    </span>
  );
}

/** A bar chart that tells you the value of the bar under your finger or mouse. */
export function BarChart({
  data,
  format,
  label,
  height = 160,
}: {
  data: { key: string; value: number; label: string; detail?: string }[];
  format: (v: number) => string;
  label: string;
  height?: number;
}) {
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(...data.map((d) => d.value), 1);
  const total = data.reduce((s, d) => s + d.value, 0);
  const shown = hover !== null ? data[hover] : null;
  const pick = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const i = Math.floor(((e.clientX - r.left) / r.width) * data.length);
    setHover(Math.max(0, Math.min(data.length - 1, i)));
  };
  return (
    <div>
      <div className="mb-3 min-h-[44px]">
        <p className="font-display text-[24px] font-semibold tracking-[-0.02em] tabular-nums">
          <Roll text={format(shown ? shown.value : total)} />
        </p>
        <p className="text-[12.5px] text-muted">
          {shown
            ? `${shown.label}${shown.detail ? ` · ${shown.detail}` : ""}`
            : label}
        </p>
      </div>
      <div
        className="flex touch-pan-y items-end gap-[3px]"
        style={{ height }}
        onPointerMove={pick}
        onPointerDown={pick}
        onPointerLeave={() => setHover(null)}
        role="img"
        aria-label={`${label}: ${format(total)}`}
      >
        {data.map((d, i) => (
          <div key={d.key} className="flex h-full flex-1 items-end">
            <div
              className={`a-grow w-full rounded-[5px] transition-colors duration-200 ${hover === null || hover === i ? "bg-blue" : "bg-blue/25"}`}
              style={{
                height: `${Math.max(3, (d.value / max) * 100)}%`,
                animationDelay: `${i * 22}ms`,
              }}
            />
          </div>
        ))}
      </div>
      <div className="mt-2 flex justify-between text-[12px] text-muted">
        <span>{data[0]?.label}</span>
        <span>{data[data.length - 1]?.label}</span>
      </div>
    </div>
  );
}

export function Thumb({
  image,
  name,
  size = 40,
}: {
  image?: string;
  name: string;
  size?: number;
}) {
  return (
    <span
      className="grid shrink-0 place-items-center overflow-hidden rounded-[10px] bg-[#f5f5f7]"
      style={{ width: size, height: size }}
    >
      {image ? (
        <Image
          src={image}
          alt=""
          width={size * 2}
          height={size * 2}
          className="h-full w-full object-contain p-1"
        />
      ) : (
        <span className="text-[12px] font-semibold text-[#6e6e73]">
          {name.slice(0, 2).toUpperCase()}
        </span>
      )}
    </span>
  );
}

export function Empty({ children }: { children: React.ReactNode }) {
  return (
    <p className="px-4 py-12 text-center text-[14px] text-muted">{children}</p>
  );
}

/**
 * Tabs that filter a list (All, To pack, …), drawn as an iOS segmented control:
 * a raised pill glides to the one you pick. Scrolls sideways when there are many.
 */
export function Tabs<T extends string>({
  value,
  onChange,
  items,
}: {
  value: T;
  onChange: (v: T) => void;
  items: { v: T; label: string; n?: number }[];
}) {
  const scroller = useRef<HTMLDivElement>(null);
  const btns = useRef(new Map<string, HTMLButtonElement>());
  const [pill, setPill] = useState<{ x: number; w: number } | null>(null);
  useLayoutEffect(() => {
    const place = () => {
      const b = btns.current.get(value);
      if (!b) return;
      setPill({ x: b.offsetLeft, w: b.offsetWidth });
      // keep the picked tab in view
      const sc = scroller.current;
      if (
        sc &&
        (b.offsetLeft < sc.scrollLeft ||
          b.offsetLeft + b.offsetWidth > sc.scrollLeft + sc.clientWidth)
      )
        sc.scrollTo({ left: b.offsetLeft - 24, behavior: "smooth" });
    };
    place();
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [value, items.length]);

  return (
    <div ref={scroller} className="scroll-quiet -mx-1 overflow-x-auto px-1">
      <div
        className="relative inline-flex min-w-max rounded-full bg-black/[0.06] p-[3px] dark:bg-white/[0.1]"
        role="tablist"
      >
        {pill && (
          <span
            aria-hidden
            className="a-seg-pill absolute left-0 top-[3px] bottom-[3px] rounded-full bg-white shadow-[0_0_0_0.5px_rgba(0,0,0,0.04),0_2px_6px_rgba(0,0,0,0.12)] dark:!bg-[#636366]"
            style={{ transform: `translateX(${pill.x}px)`, width: pill.w }}
          />
        )}
        {items.map((t) => {
          const on = value === t.v;
          return (
            <button
              key={t.v}
              ref={(el) => {
                if (el) btns.current.set(t.v, el);
                else btns.current.delete(t.v);
              }}
              type="button"
              role="tab"
              aria-selected={on}
              onClick={() => onChange(t.v)}
              className={`relative z-[1] inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-[13.5px] font-semibold transition-colors duration-200 active:opacity-60 md:h-[30px] md:text-[13px] ${
                on ? "text-ink" : "text-ink/60 hover:text-ink"
              }`}
            >
              {t.label}
              {t.n !== undefined && (
                <span
                  className={`tabular-nums ${on ? "text-muted" : "text-ink/40"}`}
                >
                  {t.n}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** A bar pinned to the bottom of the screen while a form has unsaved changes. */
export function SaveBar({
  show,
  onSave,
  onDiscard,
  canSave = true,
  note,
}: {
  show: boolean;
  onSave: () => void;
  onDiscard: () => void;
  canSave?: boolean;
  note?: string;
}) {
  if (!show) return null;
  return createPortal(
    <div className="admin-rise fixed inset-x-0 bottom-[calc(var(--tabbar,0px)+0.5rem)] z-50 px-3 md:bottom-5 md:left-[232px] md:px-8">
      <div className="mx-auto flex max-w-[1056px] items-center gap-3 rounded-2xl bg-[#1d1d1f] px-4 py-2.5 text-white shadow-[0_12px_40px_rgba(0,0,0,0.25)] dark:bg-[#2c2c2e]">
        <p className="min-w-0 flex-1 truncate text-[14px] font-medium">
          {note ?? "Unsaved changes"}
        </p>
        <button
          type="button"
          onClick={onDiscard}
          className="h-9 rounded-xl px-3 text-[14px] font-semibold text-white/80 transition hover:bg-white/10 hover:text-white"
        >
          Discard
        </button>
        <button
          type="button"
          onClick={onSave}
          disabled={!canSave}
          className="h-9 rounded-xl bg-[#fff] px-4 text-[14px] font-semibold text-[#1d1d1f] transition active:scale-[0.97] disabled:opacity-40"
        >
          Save
        </button>
      </div>
    </div>,
    document.querySelector(".admin-root") ?? document.body,
  );
}

/**
 * A box for an amount or a count. Keeps what you type while you type it (so "49," and "49.5"
 * don't snap back), reads "R1 299,50", "1 299" and "1,299.50" the South African way, and only
 * passes on numbers that make sense: never below 0, whole numbers for counts, at most 100 for
 * percentages. Anything it can't read is outlined in red and ignored.
 */
export function NumberInput({
  value,
  onChange,
  kind = "money",
  max,
  blankZero,
  className = inputCls,
  ...rest
}: Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "onChange" | "inputMode"> & {
  value: number | undefined;
  onChange: (v: number | undefined) => void;
  kind?: "money" | "whole" | "percent";
  max?: number;
  blankZero?: boolean; // show an empty box for 0
}) {
  const [text, setText] = useState<string | null>(null);
  const shown = value === undefined || (blankZero && value === 0) ? "" : kind === "money" && value % 1 ? value.toFixed(2) : String(value);
  const read = (t: string): number | undefined | null => {
    if (t.trim() === "") return undefined;
    const n = parseRand(t);
    if (n === undefined || n < 0) return null;
    if (kind === "whole" && n % 1) return null;
    const top = kind === "percent" ? Math.min(100, max ?? 100) : max;
    return top !== undefined && n > top ? null : n;
  };
  const now = text ?? shown;
  const bad = text !== null && read(text) === null;
  return (
    <input
      {...rest}
      className={`${className} ${bad ? "!shadow-[0_0_0_2px_#e5484d]" : ""}`}
      inputMode={kind === "whole" ? "numeric" : "decimal"}
      aria-invalid={bad || undefined}
      value={now}
      onChange={(e) => {
        setText(e.target.value);
        const n = read(e.target.value);
        if (n !== null) onChange(n);
      }}
      onBlur={(e) => {
        setText(null);
        rest.onBlur?.(e);
      }}
    />
  );
}
