"use client";

import { useRef } from "react";
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import Mark from "./Mark";
import { Lockup } from "./EyeWordmark";
import { formatRand } from "@/lib/products";

/**
 * The Buddy Pass: a Tech2Buddy card that fills itself in as you type your checkout details.
 * Front: your name, cellphone and email. Back: where it's going (it flips when you reach delivery).
 * A soft frame glides to whichever spot you're filling in. It never holds payment details:
 * those are entered on PayFast's page.
 */

export type PassField = "firstName" | "lastName" | "email" | "phone" | "street" | "suburb" | "city" | "postalCode" | "province" | "notes" | null;

type Zone = { left: number; top: number; width: number; height: number };
const front: Partial<Record<NonNullable<PassField>, Zone>> = {
  firstName: { left: 5, top: 63, width: 50, height: 29 },
  lastName: { left: 5, top: 63, width: 50, height: 29 },
  phone: { left: 55, top: 63, width: 41, height: 29 },
  email: { left: 5, top: 41, width: 64, height: 19 },
};
const back: Partial<Record<NonNullable<PassField>, Zone>> = {
  street: { left: 5, top: 33, width: 90, height: 17 },
  suburb: { left: 5, top: 48, width: 90, height: 15 },
  city: { left: 5, top: 48, width: 90, height: 15 },
  postalCode: { left: 5, top: 62, width: 90, height: 15 },
  province: { left: 5, top: 62, width: 90, height: 15 },
  notes: { left: 5, top: 77, width: 90, height: 17 },
};
export const isBackField = (f: PassField) => !!f && f in back;

const label = "text-[8px] font-semibold uppercase tracking-[0.18em] text-white/55 sm:text-[9px]";
const mono = "font-mono tracking-[0.04em]";

function Frame({ zone }: { zone?: Zone }) {
  return (
    <AnimatePresence>
      {zone && (
        <motion.span
          aria-hidden
          className="pointer-events-none absolute rounded-xl border border-white/70 bg-white/[0.08] shadow-[0_0_0_4px_rgba(255,255,255,.08),0_0_24px_rgba(255,255,255,.25)]"
          initial={{ opacity: 0, left: `${zone.left}%`, top: `${zone.top}%`, width: `${zone.width}%`, height: `${zone.height}%` }}
          animate={{ opacity: 1, left: `${zone.left}%`, top: `${zone.top}%`, width: `${zone.width}%`, height: `${zone.height}%` }}
          exit={{ opacity: 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
        />
      )}
    </AnimatePresence>
  );
}

function Face({ children, backSide = false }: { children: React.ReactNode; backSide?: boolean }) {
  return (
    <div
      className="absolute inset-0 overflow-hidden rounded-[22px] text-white shadow-[0_30px_60px_-24px_rgba(23,40,160,.65),inset_0_1px_0_rgba(255,255,255,.25)] [backface-visibility:hidden]"
      style={{
        transform: backSide ? "rotateY(180deg)" : undefined,
        background: "radial-gradient(120% 140% at 0% 0%, #4d74ff 0%, #2f5bff 38%, #1f3fd1 70%, #15279a 100%)",
      }}
    >
      {/* orbit rings, like the eyes */}
      <span aria-hidden className="absolute -right-[18%] -top-[40%] aspect-square w-[75%] rounded-full border border-white/10" />
      <span aria-hidden className="absolute -right-[6%] -top-[22%] aspect-square w-[50%] rounded-full border border-white/10" />
      <span aria-hidden className="absolute -bottom-[60%] -left-[20%] aspect-square w-[80%] rounded-full bg-white/[0.04]" />
      {children}
    </div>
  );
}

export default function BuddyPass({
  name,
  email,
  phone,
  street,
  area,
  code,
  notes,
  collect,
  total,
  items,
  focus,
  flipped,
  onFlip,
}: {
  name: string;
  email: string;
  phone: string;
  street: string;
  area: string; // suburb, city
  code: string; // postal code · province
  notes: string;
  collect: boolean;
  total: number;
  items: number;
  focus: PassField;
  flipped: boolean;
  onFlip: () => void;
}) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  // tilt and a light sheen that follow the pointer
  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);
  const rx = useSpring(useTransform(my, [0, 1], [7, -7]), { stiffness: 150, damping: 18 });
  const ry = useSpring(useTransform(mx, [0, 1], [-9, 9]), { stiffness: 150, damping: 18 });
  const sheen = useTransform([mx, my] as const, ([x, y]: number[]) => `radial-gradient(circle at ${x * 100}% ${y * 100}%, rgba(255,255,255,.28), transparent 45%)`);

  const move = (e: React.PointerEvent) => {
    if (reduce || e.pointerType !== "mouse") return;
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    mx.set((e.clientX - r.left) / r.width);
    my.set((e.clientY - r.top) / r.height);
  };
  const leave = () => {
    mx.set(0.5);
    my.set(0.5);
  };

  const shown = (v: string, fallback: string) => (v.trim() ? v : fallback);

  return (
    <div className="mx-auto w-full max-w-[420px]">
      <div ref={ref} onPointerMove={move} onPointerLeave={leave} className="[perspective:1200px]">
        <motion.div style={reduce ? undefined : { rotateX: rx, rotateY: ry }} className="[transform-style:preserve-3d]">
          <motion.div
            animate={{ rotateY: flipped ? 180 : 0 }}
            transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 120, damping: 18 }}
            className="relative aspect-[1.586] w-full [transform-style:preserve-3d]"
          >
            {/* ---------- front ---------- */}
            <Face>
              <div className="absolute left-[5%] top-[9%]">
                <Lockup size={17} tone="white" />
              </div>
              <div className="absolute right-[5%] top-[7%] flex items-center gap-2">
                <span className={label}>Buddy Pass</span>
                <Mark size={30} tone="onBlue" track={false} />
              </div>
              {/* the "chip": your order */}
              <div className="absolute left-[5%] top-[25%] flex items-center gap-2.5">
                <span className="grid h-[26px] w-[36px] place-items-center rounded-[6px] bg-[linear-gradient(135deg,#ffe8a3,#e6b84d)] shadow-inner sm:h-[30px] sm:w-[42px]">
                  <span className="h-[60%] w-[70%] rounded-[3px] border border-black/15" />
                </span>
                <span className={`${mono} text-[11px] text-white/80 sm:text-[12px]`}>
                  {items} {items === 1 ? "item" : "items"} · {formatRand(total)}
                </span>
              </div>
              <div className="absolute left-[7%] top-[43%] w-[60%]">
                <p className={label}>Receipt to</p>
                <p className={`${mono} mt-0.5 truncate text-[11px] sm:text-[13px] ${email ? "" : "text-white/40"}`}>{shown(email, "you@email.com")}</p>
              </div>
              <div className="absolute bottom-[10%] left-[7%] w-[46%]">
                <p className={label}>Buddy</p>
                <p className={`${mono} mt-0.5 truncate text-[14px] font-semibold uppercase sm:text-[17px] ${name.trim() ? "" : "text-white/40"}`}>{shown(name, "Your name")}</p>
              </div>
              <div className="absolute bottom-[10%] right-[6%] w-[38%] text-right">
                <p className={label}>Cell</p>
                <p className={`${mono} mt-0.5 truncate text-[12px] sm:text-[14px] ${phone ? "" : "text-white/40"}`}>{shown(phone, "082 000 0000")}</p>
              </div>
              <Frame zone={!flipped && focus ? front[focus] : undefined} />
              <motion.span aria-hidden className="pointer-events-none absolute inset-0" style={{ background: sheen }} />
            </Face>

            {/* ---------- back ---------- */}
            <Face backSide>
              <div className="absolute inset-x-0 top-[9%] h-[15%] bg-[#0d1a66]" />
              <p className={`absolute left-[7%] top-[28%] ${label}`}>{collect ? "Collect" : "Deliver to"}</p>
              {collect ? (
                <div className="absolute inset-x-[7%] top-[40%] flex items-center gap-3">
                  <span className="rotate-[-6deg] rounded-lg border-2 border-white/80 px-3 py-1 font-mono text-[15px] font-bold tracking-[0.2em] sm:text-[18px]">COLLECT</span>
                  <span className="text-[11px] leading-snug text-white/70 sm:text-[12px]">We&apos;ll email and SMS you when it&apos;s ready.</span>
                </div>
              ) : (
                <div className={`${mono} absolute inset-x-[7%] top-[36%] space-y-[3%] text-[12px] leading-tight sm:text-[14px]`}>
                  <p className={`truncate ${street ? "" : "text-white/40"}`}>{shown(street, "Street address")}</p>
                  <p className={`truncate ${area ? "" : "text-white/40"}`}>{shown(area, "Suburb, city")}</p>
                  <p className={`truncate ${code ? "" : "text-white/40"}`}>{shown(code, "Postal code · Province")}</p>
                </div>
              )}
              <p className={`${mono} absolute bottom-[8%] left-[7%] right-[24%] truncate text-[10px] text-white/60 sm:text-[11px]`}>{notes ? `Note: ${notes}` : "Notes for the driver show here"}</p>
              <span className="absolute bottom-[7%] right-[6%]">
                <Mark size={26} tone="onBlue" track={false} blink={false} />
              </span>
              <Frame zone={flipped && focus ? back[focus] : undefined} />
            </Face>
          </motion.div>
        </motion.div>
      </div>
      <button type="button" onClick={onFlip} className="mx-auto mt-3 flex items-center gap-1.5 text-[13px] font-medium text-muted transition-colors hover:text-ink">
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" aria-hidden>
          <path d="M4 12a8 8 0 0 1 14-5.3M20 12a8 8 0 0 1-14 5.3M18 3v4h-4M6 21v-4h4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        Flip card
      </button>
    </div>
  );
}
