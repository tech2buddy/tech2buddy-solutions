"use client";

import Image from "next/image";
import { formatRand, type Product } from "@/lib/products";

/* Stand-in until the power bank's photo is shot: a matte magnetic pack drawn in CSS */
export function PowerBank({ className = "" }: { className?: string }) {
  return (
    <span aria-hidden className={`relative h-[62%] w-[34%] -rotate-6 rounded-[22%/14%] bg-[linear-gradient(150deg,#55565c,#2a2b30_55%,#1d1d21)] shadow-[0_30px_40px_-24px_rgba(0,0,0,.55),inset_0_1px_0_rgba(255,255,255,.18)] transition-transform duration-700 ease-[cubic-bezier(.34,1.56,.64,1)] group-hover:-translate-y-2 group-hover:-rotate-3 ${className}`}>
      <span className="absolute left-1/2 top-[30%] aspect-square w-[58%] -translate-x-1/2 rounded-full border border-white/10 shadow-[inset_0_1px_2px_rgba(0,0,0,.5)]" />
      <span className="absolute bottom-[5%] left-1/2 h-[2.5%] w-[22%] -translate-x-1/2 rounded-full bg-black/60" />
    </span>
  );
}

/** The product floating in its card: a transparent cutout over a soft pool of light. */
export function ProductVisual({ p }: { p: Product }) {
  return (
    <div className="light-zone relative mx-auto my-2 grid aspect-square w-full place-items-center sm:my-4 sm:aspect-[4/3] dark:rounded-2xl dark:bg-[#f5f5f7]">
      <span aria-hidden className="absolute inset-x-[12%] bottom-[8%] top-[18%] rounded-full bg-[radial-gradient(closest-side,#f2f3f7,transparent)] transition-transform duration-700 group-hover:scale-110" />
      {p.image ? (
        <Image
          src={p.image}
          alt={p.name}
          fill
          sizes="(min-width:1024px) 360px, 45vw"
          className="object-contain p-1 transition-transform sm:p-2 duration-700 ease-[cubic-bezier(.34,1.56,.64,1)] group-hover:-translate-y-2 group-hover:scale-[1.04]"
        />
      ) : (
        <PowerBank />
      )}
    </div>
  );
}

export const cardCls =
  "card group flex h-full flex-col rounded-[22px] p-3.5 transition-all sm:rounded-[28px] sm:p-6 duration-500 ease-[cubic-bezier(.34,1.56,.64,1)] hover:-translate-y-1.5 hover:shadow-[0_0_0_1px_rgba(47,91,255,.25),0_30px_60px_-30px_rgba(47,91,255,.35)]";

/** Category, badge, photo, name and spec: everything above the price row. */
export function ProductBody({ p }: { p: Product }) {
  return (
    <>
      <div className="flex min-h-5 items-center justify-between gap-2 text-[11px] text-muted sm:text-[13px]">
        <span className="truncate">{p.category}</span>
        {p.badge && <span className="shrink-0 rounded-full bg-surface px-2 py-0.5 font-medium text-ink/70 sm:px-2.5">{p.badge}</span>}
      </div>
      <ProductVisual p={p} />
      <h3 className="mt-1 text-[15px] font-semibold leading-tight tracking-[-0.02em] sm:mt-2 sm:text-2xl sm:tracking-[-0.03em]">{p.name}</h3>
      <p className="mt-1 line-clamp-2 text-[12px] leading-snug text-muted sm:text-[15px]">{p.spec}</p>
    </>
  );
}

export function Price({ p }: { p: Product }) {
  return <span className="text-[15px] font-semibold sm:text-lg">{formatRand(p.price)}</span>;
}
