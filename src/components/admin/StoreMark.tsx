"use client";

import { Suspense, use } from "react";
import { browser } from "react-dom";
import { fonts, themes } from "@/lib/admin/brand";
import { useKit } from "@/lib/admin/kit";
import { useAdmin } from "@/lib/admin/store";

/** The client's own logo, or their store's name in their font. Tops their admin, so it's clear whose store it is. */
export default function StoreMark({ size = 22 }: { size?: number }) {
  return (
    <Suspense fallback={<span className="block" style={{ height: size * 1.3 }} />}>
      <Mark size={size} />
    </Suspense>
  );
}

function Mark({ size }: { size: number }) {
  use(browser("The demo data lives in this browser."));
  const kit = useKit();
  const { name } = useAdmin().settings.store;
  if (kit.logo)
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={kit.logo} alt={name} className="w-auto max-w-full object-contain object-left dark:rounded-md dark:bg-[#fff] dark:px-1" style={{ height: size * 1.5 }} />
    );
  const upper = themes.find((t) => t.id === kit.theme)?.upper;
  return (
    <span
      className={`block truncate font-extrabold tracking-[-0.03em] text-ink ${upper ? "uppercase" : ""}`}
      style={{ fontFamily: fonts.find((f) => f.id === kit.font)?.heading, fontSize: size, lineHeight: 1.3 }}
    >
      {name}
    </span>
  );
}
