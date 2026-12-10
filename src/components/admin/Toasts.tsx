"use client";

import { use } from "react";
import { browser } from "react-dom";
import { useToasts } from "@/lib/toast";

/** The short confirmations at the bottom of the screen. */
export default function Toasts() {
  use(browser("Toasts only appear in the browser."));
  const list = useToasts();
  return (
    <div
      className="pointer-events-none fixed inset-x-0 bottom-[var(--toast)] z-[70] flex flex-col items-center gap-2 px-4 md:bottom-6 md:left-[232px]"
      aria-live="polite"
    >
      {list.map((t) => (
        <div
          key={t.id}
          className="admin-toast flex max-w-[420px] items-center gap-2 rounded-xl bg-[#1d1d1f] px-4 py-2.5 text-[14px] font-medium text-white shadow-[0_10px_30px_rgba(0,0,0,0.25)] dark:bg-[#3a3a3c]"
        >
          <svg
            viewBox="0 0 16 16"
            className="h-4 w-4 shrink-0 text-[#6ee7b7]"
            fill="none"
            aria-hidden
          >
            <path
              d="m3.5 8.5 3 3 6-7"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span className="truncate">{t.text}</span>
        </div>
      ))}
    </div>
  );
}
