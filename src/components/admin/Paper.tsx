"use client";

import { useState } from "react";
import { createPortal, flushSync } from "react-dom";
import { fonts, palette, themes } from "@/lib/admin/brand";
import { useKit } from "@/lib/admin/kit";
import { getState } from "@/lib/admin/store";

/**
 * Everything the store prints or saves as PDF, on its own letterhead: its logo, colour and font from
 * Design, and its contact details from Settings. It's the seller's document, so our name isn't on it.
 */

/** Shows a document only to the printer. Returns the document's place on the page, and a way to print one. */
export function usePrint() {
  const [doc, setDoc] = useState<React.ReactNode>(null);
  const print = async (what: React.ReactNode, title: string) => {
    flushSync(() => setDoc(what));
    // a logo or font that hasn't loaded yet would leave a gap on the paper
    await Promise.all([document.fonts.ready, ...[...document.querySelectorAll<HTMLImageElement>(".paper img")].map((i) => i.decode().catch(() => {}))]);
    const was = document.title;
    document.title = `${getState().settings.store.name} ${title}`; // browsers use it as the PDF's file name
    // Phones can say they're done while the PDF is still being made, so it stays until the next tap or key.
    const tidy = () => {
      window.removeEventListener("pointerdown", tidy);
      window.removeEventListener("keydown", tidy);
      document.title = was;
      setDoc(null);
    };
    const printed = () => {
      window.addEventListener("pointerdown", tidy);
      window.addEventListener("keydown", tidy);
    };
    window.addEventListener("afterprint", printed, { once: true });
    window.print();
  };
  return { print, paper: doc && createPortal(<div className="paper">{doc}</div>, document.body) };
}

/** One document on the store's letterhead. The head and foot repeat if it runs onto another page. */
export function Sheet({ title, number, children }: { title: string; number: string; children: React.ReactNode }) {
  const kit = useKit();
  const { store } = getState().settings;
  const theme = themes.find((t) => t.id === kit.theme) ?? themes[0];
  const { brand, onBrand, soft, text } = palette(kit.color, themes[0]); // paper is white, whatever the shop's theme
  const font = fonts.find((f) => f.id === kit.font) ?? fonts[0];
  const heading = { fontFamily: font.heading } as const;
  const contact = [store.email, store.phone, store.address, store.vatNumber && `VAT no. ${store.vatNumber}`].filter(Boolean);
  return (
    <table className="sheet" style={{ "--p-brand": brand, "--p-on": onBrand, "--p-soft": soft, "--p-text": text, "--p-heading": font.heading, fontFamily: font.body } as React.CSSProperties}>
      <thead>
        <tr>
          <td>
            <div className="h-[3mm] bg-[var(--p-brand)]" />
            <div className="h-[11mm]" />
          </td>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td className="px-[16mm] align-top">
            <header className="flex items-start justify-between gap-10">
              {kit.logo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={kit.logo} alt={store.name} className="max-h-[18mm] max-w-[70mm] object-contain object-left" />
              ) : (
                <p className={`max-w-[95mm] text-[25px] font-extrabold leading-[1.05] tracking-[-0.03em] ${theme.upper ? "uppercase" : ""}`} style={heading}>
                  {store.name}
                </p>
              )}
              <div className="text-right">
                <h1 className="text-[25px] font-bold leading-[1.05] tracking-[-0.03em] text-[var(--p-text)]" style={heading}>
                  {title}
                </h1>
                <p className="mt-1.5 text-[13px] font-semibold tabular-nums">{number}</p>
              </div>
            </header>
            {children}
          </td>
        </tr>
      </tbody>
      <tfoot>
        <tr>
          <td className="px-[16mm] pb-[10mm] pt-[8mm] align-bottom">
            <div className="border-t border-[#e5e5ea] pt-3 text-[10.5px] leading-relaxed text-[#6b6b73]">
              <span className="font-semibold text-[#111114]">{store.name}</span>
              {contact.map((x) => (
                <span key={x}>&nbsp;&nbsp;·&nbsp; {x}</span>
              ))}
            </div>
          </td>
        </tr>
      </tfoot>
    </table>
  );
}

/** Money on paper always shows its cents, so the columns line up. */
export const cash = (n: number) => `R${n.toLocaleString("en-ZA", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

/** A label over its value: who it's for, the date, how it was paid. */
export function Fact({ label, children, className = "" }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={className}>
      <p className="text-[10.5px] text-[#6b6b73]">{label}</p>
      <div className="mt-1 text-[12.5px] leading-[1.5]">{children}</div>
    </div>
  );
}

export type Cell = { label: string; right?: boolean; width?: string };

/** A table with the store's colour under its headings. Its headings repeat on every page. */
export function Lines({ cells, rows, foot }: { cells: Cell[]; rows: { key: string; cells: React.ReactNode[] }[]; foot?: React.ReactNode[] }) {
  const side = (c: Cell) => (c.right ? "text-right pl-4" : "text-left pr-4");
  return (
    <table className="mt-9 w-full border-separate border-spacing-0 text-[12px]">
      <thead>
        <tr className="text-[10.5px] text-[#6b6b73]">
          {cells.map((c, i) => (
            <th key={i} style={{ width: c.width }} className={`border-b-2 border-[var(--p-brand)] pb-2 font-medium ${side(c)}`}>
              {c.label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.key} className="break-inside-avoid">
            {r.cells.map((x, i) => (
              <td key={i} className={`border-b border-[#e5e5ea] py-2.5 align-middle tabular-nums ${side(cells[i])}`}>
                {x}
              </td>
            ))}
          </tr>
        ))}
        {foot && (
          <tr className="break-inside-avoid font-semibold">
            {foot.map((x, i) => (
              <td key={i} className={`border-t-2 border-[var(--p-brand)] py-3 tabular-nums ${side(cells[i])}`}>
                {x}
              </td>
            ))}
          </tr>
        )}
      </tbody>
    </table>
  );
}

/** An item's name with its code under it. */
export const Item = ({ name, code }: { name: string; code: string }) => (
  <>
    <span className="block font-semibold">{name}</span>
    <span className="block text-[10.5px] text-[#6b6b73]">{code}</span>
  </>
);
