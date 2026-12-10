"use client";

import { use, useState, useSyncExternalStore } from "react";
import { browser } from "react-dom";
import { isOurs } from "@/lib/admin/place";
import { Btn, Modal } from "./ui";

/**
 * Helps a seller put their admin on their phone's home screen. Android can do it with one tap;
 * iPhones only allow it by hand, so those get the steps. Never shown in our own store or HQ.
 * When the app is in the stores, this is where the download buttons go.
 */

type Offer = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> };

// Android's offer can come before any screen is ready, so it's kept here until someone taps Add
let offer: Offer | null = null;
let installed = false;
const listeners = new Set<() => void>();
const changed = () => listeners.forEach((f) => f());
if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    offer = e as Offer;
  });
  window.addEventListener("appinstalled", () => {
    installed = true;
    changed();
  });
}

const LATER = "t2b-install-later";
/** Already opened from the home screen, or just added. */
const done = () => installed || matchMedia("(display-mode: standalone)").matches || (navigator as { standalone?: boolean }).standalone === true;
const useDone = () => useSyncExternalStore((f) => (listeners.add(f), () => listeners.delete(f)), done);

function useInstall() {
  const [steps, setSteps] = useState(false);
  const add = async () => {
    if (!offer) return setSteps(true);
    const o = offer;
    offer = null; // an offer works once
    try {
      await o.prompt();
      if ((await o.userChoice).outcome === "accepted") {
        installed = true;
        changed();
      }
    } catch {
      setSteps(true); // the browser wouldn't ask, so show how to do it by hand
    }
  };
  return { add, sheet: <Steps open={steps} onClose={() => setSteps(false)} /> };
}

/** On the phone's home page, until it's added or put off. */
export function InstallCard() {
  const isDone = useDone();
  const [later, setLater] = useState(() => !!localStorage.getItem(LATER));
  const { add, sheet } = useInstall();
  if (isDone || later || isOurs()) return null;
  return (
    <section className="a-card mb-3 flex items-center gap-3 rounded-[20px] p-3 md:hidden" aria-label="Add to your home screen">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/app/icon-192.png" alt="" className="h-11 w-11 shrink-0 rounded-[11px]" />
      <div className="min-w-0 flex-1">
        <p className="text-[15px] font-semibold leading-tight">Add to your phone</p>
        <p className="mt-0.5 text-[13px] leading-snug text-muted">Opens like an app</p>
      </div>
      <Btn variant="primary" onClick={add}>
        Add
      </Btn>
      <button
        type="button"
        aria-label="Not now"
        onClick={() => (localStorage.setItem(LATER, "1"), setLater(true))}
        className="-mx-1.5 grid h-10 w-8 shrink-0 place-items-center text-muted active:opacity-60"
      >
        <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" aria-hidden>
          <path d="m4 4 8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      </button>
      {sheet}
    </section>
  );
}

/** Always in the phone's More menu, for anyone who tapped it away. */
export function InstallRow() {
  use(browser("Only the browser knows if it's installed."));
  const isDone = useDone();
  const { add, sheet } = useInstall();
  if (isDone || isOurs()) return null;
  return (
    <>
      <button type="button" onClick={add} className="mx-1 mt-2 flex h-12 w-[calc(100%-0.5rem)] items-center justify-center rounded-2xl bg-black/[0.04] text-[15px] font-semibold active:scale-[0.98] dark:bg-white/[0.08]">
        Add to home screen
      </button>
      {sheet}
    </>
  );
}

function Steps({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ua = navigator.userAgent;
  const apple = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const inApp = /Instagram|FBAN|FBAV|WhatsApp|TikTok/i.test(ua); // their built-in browsers can't add anything
  const steps = [
    ...(inApp ? [`Open this page in ${apple ? "Safari" : "Chrome"} first`] : []),
    ...(apple ? ["Tap Share. Can't see it? Tap ••• first", "Scroll down and tap Add to Home Screen", "Tap Add"] : ["Tap the ⋮ menu at the top right", "Tap Add to home screen, or Install app", "Tap Install"]),
  ];
  return (
    <Modal open={open} onClose={onClose} title="Add to your home screen" footer={<Btn variant="primary" onClick={onClose}>Done</Btn>}>
      <ol className="space-y-4 py-1">
        {steps.map((t, i) => (
          <li key={t} className="flex items-baseline gap-4 text-[16px]">
            <span className="w-4 font-display text-[22px] font-bold leading-none">{i + 1}</span>
            {t}
          </li>
        ))}
      </ol>
    </Modal>
  );
}
