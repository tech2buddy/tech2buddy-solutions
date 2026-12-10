"use client";

import { useRef, useState } from "react";
import { Logo } from "@/components/Nav";

const digits = 6;

/** The small box in front of HQ. It checks by itself once all six digits are in. */
export default function PinBox() {
  const input = useRef<HTMLInputElement>(null);
  const [pin, setPin] = useState("");
  const [is, setIs] = useState<"typing" | "checking" | "wrong" | "open" | "offline">("typing");
  const busy = is === "checking" || is === "open";

  const check = async (full: string) => {
    setIs("checking");
    try {
      const res = await fetch("/api/hq-pin", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ pin: full }) });
      if (res.ok) {
        setIs("open");
        // the address is already the page you asked for
        if (/^\/hq(\/|$)/.test(location.pathname)) location.reload();
        else location.replace("/hq");
        return;
      }
      setIs(res.status === 401 ? "wrong" : "offline");
    } catch {
      setIs("offline");
    }
    setPin("");
    input.current?.focus();
  };

  const type = (text: string) => {
    if (busy) return;
    const next = text.replace(/\D/g, "").slice(0, digits);
    setPin(next);
    setIs("typing");
    if (next.length === digits) check(next);
  };

  return (
    <main className="admin-root grid min-h-dvh place-items-center bg-surface px-4 pb-[12vh] text-ink">
      <div className="admin-page w-full max-w-[340px] text-center">
        <Logo size={26} />
        <div className="a-card mt-7 rounded-[28px] px-6 pb-6 pt-7">
          <h1 className="font-display text-[24px] font-bold leading-none tracking-[-0.025em]">Enter your PIN</h1>
          <label className={`relative mt-6 flex cursor-text justify-between ${is === "wrong" ? "pin-shake" : ""}`}>
            {Array.from({ length: digits }, (_, i) => {
              const here = i === pin.length && !busy;
              return (
                <span
                  key={i}
                  aria-hidden
                  className={`grid h-[52px] w-[42px] place-items-center rounded-[14px] transition duration-200 ${
                    is === "open" ? "bg-blue text-[#fff]" : is === "wrong" ? "bg-[#d70015]/10 dark:bg-[#ff6961]/25" : "bg-black/[0.05] dark:bg-[#ffffff1f]"
                  } ${here ? "shadow-[inset_0_0_0_2px_var(--blue)]" : ""}`}
                >
                  <span className={`h-3 w-3 rounded-full bg-current transition duration-200 ${i < pin.length ? "scale-100" : "scale-0"} ${is === "checking" ? "animate-pulse" : ""}`} />
                </span>
              );
            })}
            {/* one real box over the six, so typing, pasting and the phone's number pad all just work */}
            <input
              ref={input}
              value={pin}
              onChange={(e) => type(e.target.value)}
              readOnly={busy}
              aria-label="6-digit PIN"
              aria-invalid={is === "wrong"}
              inputMode="numeric"
              autoComplete="off"
              autoFocus
              className="absolute inset-0 h-full w-full cursor-text opacity-0"
            />
          </label>
          <p role="status" className={`mt-4 h-5 text-[14px] ${is === "wrong" || is === "offline" ? "font-medium text-[#d70015] dark:text-[#ff6961]" : "text-muted"}`}>
            {is === "wrong" ? "Wrong PIN. Try again." : is === "offline" ? "Couldn't check it. Try again." : is === "open" ? "Opening…" : "Tech2Buddy team only"}
          </p>
        </div>
      </div>
    </main>
  );
}
