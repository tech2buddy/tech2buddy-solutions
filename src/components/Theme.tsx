"use client";

import { useEffect, useState } from "react";

/**
 * Light and dark mode.
 * The site always opens in light. Visitors switch with the button in the nav bar,
 * and their choice is remembered on that device.
 */
const KEY = "t2b-theme";
const EVENT = "t2b-theme";

/** Runs in <head> before the first paint, so a visitor who chose dark never sees a white flash. */
export const themeScript = `try{var d=localStorage.getItem("${KEY}")==="dark",e=document.documentElement;e.classList.toggle("dark",d);e.style.colorScheme=d?"dark":"light"}catch(e){}`;

function apply(dark: boolean) {
  const html = document.documentElement;
  html.classList.toggle("dark", dark);
  html.style.colorScheme = dark ? "dark" : "light";
  // the browser bar on phones matches the page
  document.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.setAttribute("content", dark ? "#0b0b0d" : "#ffffff"));
}

function readDark() {
  try {
    return localStorage.getItem(KEY) === "dark";
  } catch {
    return false;
  }
}

export function setDark(dark: boolean) {
  try {
    if (dark) localStorage.setItem(KEY, "dark");
    else localStorage.removeItem(KEY);
  } catch {}
  apply(dark);
  window.dispatchEvent(new Event(EVENT));
}

/** Whether the page is dark, kept in step across tabs. */
export function useTheme() {
  const [dark, set] = useState(false);
  useEffect(() => {
    const sync = () => set(readDark());
    const t = setTimeout(sync, 0);
    const onStorage = () => {
      apply(readDark());
      sync();
    };
    window.addEventListener(EVENT, sync);
    window.addEventListener("storage", onStorage);
    return () => {
      clearTimeout(t);
      window.removeEventListener(EVENT, sync);
      window.removeEventListener("storage", onStorage);
    };
  }, []);
  return { dark };
}

const sun = "M12 4V2M12 22v-2M4 12H2M22 12h-2M5.6 5.6 4.2 4.2M19.8 19.8l-1.4-1.4M5.6 18.4l-1.4 1.4M19.8 4.2l-1.4 1.4M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10Z";
const moon = "M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z";

/** One tap swaps light and dark (the nav bar). */
export function ThemeToggle({ className = "" }: { className?: string }) {
  const { dark } = useTheme();
  return (
    <button
      type="button"
      onClick={() => setDark(!dark)}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      title={dark ? "Light mode" : "Dark mode"}
      className={`grid h-11 w-11 place-items-center rounded-full transition active:scale-90 ${className}`}
    >
      <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" aria-hidden>
        <path d={dark ? sun : moon} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );
}
