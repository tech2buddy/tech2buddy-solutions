"use client";

import { useState } from "react";
import { saveCsv, today } from "@/lib/admin/files";
import { importProducts, rand, useAdmin } from "@/lib/admin/store";
import type { AdminProduct, Category, ProductStatus } from "@/lib/admin/types";
import { roomFor } from "@/lib/admin/plans";
import { Locked, usePlan } from "./Plan";
import { Btn, Modal } from "./ui";

/**
 * Products to and from a spreadsheet, like Shopify's product CSV.
 * One row per product, matched on SKU: a known SKU updates that product, a new SKU adds one.
 * Opens in Excel or Google Sheets. Photos and variants stay as they are (edit those on the product).
 */

const columns = ["SKU", "Title", "Short line", "Description", "Category", "Price", "Compare-at price", "Cost per item", "Quantity", "Low stock at", "Status", "Barcode", "Type", "Vendor", "Tags", "Weight (kg)", "URL handle"] as const;
type Col = (typeof columns)[number];

const statusWord: Record<ProductStatus, string> = { active: "Active", draft: "Draft", archived: "Archived" };
const slug = (s: string) => s.toLowerCase().replace(/["'”]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

function toCsv(rows: (string | number)[][]) {
  // the BOM makes Excel read R and accents correctly
  return "\uFEFF" + rows.map((r) => r.map((c) => (/[",\n\r]/.test(String(c)) ? `"${String(c).replace(/"/g, '""')}"` : String(c))).join(",")).join("\r\n");
}

export function exportProducts(products: AdminProduct[], categories: Category[]) {
  const cat = (id: string) => categories.find((c) => c.id === id)?.name ?? "";
  saveCsv(
    `products-${today()}`,
    toCsv([
      [...columns],
      ...products.map((p) => [
        p.code,
        p.name,
        p.spec,
        p.about,
        cat(p.category),
        p.price,
        p.compareAt ?? "",
        p.cost ?? "",
        p.trackStock === false ? "" : p.stock,
        p.lowStockAt,
        statusWord[p.status],
        p.barcode ?? "",
        p.type ?? "",
        p.vendor ?? "",
        (p.tags ?? []).join(", "),
        p.weight ?? "",
        p.handle ?? "",
      ]),
    ]),
  );
}

/** A small, strict CSV reader: commas, quoted fields with "" and line breaks inside quotes. */
function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  text = text.replace(/^\uFEFF/, "");
  // Excel in South Africa often saves with semicolons; go by whichever the header row uses
  const first = text.split(/\r?\n/, 1)[0];
  const sep = (first.match(/;/g)?.length ?? 0) > (first.match(/,/g)?.length ?? 0) ? ";" : ",";
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === sep) {
      row.push(cell);
      cell = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else cell += ch;
  }
  if (cell || row.length) {
    row.push(cell);
    rows.push(row);
  }
  return rows.filter((r) => r.some((c) => c.trim()));
}

type Planned = { product: AdminProduct; isNew: boolean; row: number };
type Plan = { items: Planned[]; problems: string[]; newCategories: Category[] };

/** Read the sheet against the current products. Nothing changes until the import is confirmed. */
function plan(text: string, products: AdminProduct[], categories: Category[]): Plan {
  const rows = parseCsv(text);
  const problems: string[] = [];
  if (rows.length < 2) return { items: [], problems: ["The file has no product rows."], newCategories: [] };
  const head = rows[0].map((h) => h.trim().toLowerCase());
  const at = (c: Col) => head.indexOf(c.toLowerCase());
  if (at("SKU") < 0 || at("Title") < 0) return { items: [], problems: ['The first row must have the column names, with at least "SKU" and "Title". Download the template to see them.'], newCategories: [] };

  const newCategories: Category[] = [];
  const catId = (name: string) => {
    const n = name.trim();
    if (!n) return "";
    const found = [...categories, ...newCategories].find((c) => c.name.toLowerCase() === n.toLowerCase());
    if (found) return found.id;
    const c = { id: slug(n), name: n, description: "" };
    newCategories.push(c);
    return c.id;
  };
  // "R1 299,50", "1299.50" and "1,299.50" all read as 1299.5
  const money = (v: string) => {
    const t = v.replace(/[R\s\u00a0]/gi, "");
    return Number(t.includes(".") ? t.replace(/,/g, "") : t.replace(",", "."));
  };

  const items: Planned[] = [];
  const seen = new Set<string>();
  rows.slice(1).forEach((r, k) => {
    const line = k + 2; // as numbered in Excel
    // a missing column or an empty cell both mean "leave it as it is"
    const get = (c: Col) => (at(c) >= 0 ? (r[at(c)] ?? "").trim() || undefined : undefined);
    const code = (get("SKU") ?? "").toUpperCase();
    const name = get("Title") ?? "";
    if (!code) return void problems.push(`Row ${line}: no SKU.`);
    if (seen.has(code)) return void problems.push(`Row ${line}: SKU ${code} is in the file twice.`);
    seen.add(code);
    const old = products.find((p) => p.code === code);
    if (!name && !old) return void problems.push(`Row ${line}: ${code} needs a title.`);

    const num = (c: Col, check: (n: number) => boolean, what: string) => {
      const v = get(c);
      if (v === undefined || v === "") return undefined;
      const n = money(v);
      if (!Number.isFinite(n) || !check(n)) {
        problems.push(`Row ${line}: ${what} "${v}" isn't a valid number.`);
        return null;
      }
      return n;
    };
    const price = num("Price", (n) => n >= 0, "price");
    const compareAt = num("Compare-at price", (n) => n >= 0, "compare-at price");
    const cost = num("Cost per item", (n) => n >= 0, "cost");
    const stock = num("Quantity", (n) => Number.isInteger(n), "quantity");
    const low = num("Low stock at", (n) => Number.isInteger(n) && n >= 0, "low stock level");
    const weight = num("Weight (kg)", (n) => n >= 0, "weight");
    if ([price, compareAt, cost, stock, low, weight].includes(null)) return;
    if (!old && price === undefined) return void problems.push(`Row ${line}: ${code} needs a price.`);

    const st = get("Status")?.toLowerCase();
    const status = st ? (Object.keys(statusWord) as ProductStatus[]).find((s) => s === st) : undefined;
    if (st && !status) return void problems.push(`Row ${line}: status must be Active, Draft or Archived.`);

    const keep = <T,>(v: T | undefined, before: T) => (v === undefined ? before : v);
    const base: AdminProduct = old ?? { code, name, spec: "", category: "", price: 0, stock: 0, lowStockAt: 3, status: "draft", about: "", updatedAt: "" };
    const hasVariants = !!old?.variants?.length; // a variant product keeps its own prices and stock
    const text = (c: Col, before: string) => keep(get(c), before);
    const opt = (c: Col, before?: string) => {
      const v = get(c);
      return v === undefined ? before : v || undefined;
    };
    const cat = get("Category");
    const product: AdminProduct = {
      ...base,
      name: name || base.name,
      spec: text("Short line", base.spec),
      about: text("Description", base.about),
      category: cat === undefined ? base.category : catId(cat),
      price: hasVariants ? base.price : keep(price ?? undefined, base.price),
      compareAt: compareAt === undefined ? base.compareAt : compareAt || undefined,
      cost: cost === undefined ? base.cost : cost || undefined,
      stock: hasVariants || stock === undefined ? base.stock : stock!,
      lowStockAt: keep(low ?? undefined, base.lowStockAt),
      status: status ?? base.status,
      barcode: opt("Barcode", base.barcode),
      type: opt("Type", base.type),
      vendor: opt("Vendor", base.vendor),
      tags: get("Tags") === undefined ? base.tags : get("Tags")!.split(",").map((t) => t.trim()).filter(Boolean),
      weight: weight === undefined ? base.weight : weight || undefined,
      handle: opt("URL handle", base.handle) || base.handle || slug(name || base.name),
    };
    if (product.compareAt && product.compareAt <= product.price) product.compareAt = undefined;
    // only rows that change something count as updates
    if (old && JSON.stringify({ ...old, updatedAt: "" }) === JSON.stringify({ ...product, updatedAt: "" })) return;
    items.push({ product, isNew: !old, row: line });
  });
  return { items, problems, newCategories: newCategories.filter((c) => items.some((x) => x.product.category === c.id)) };
}

export function ImportDialog({ onClose }: { onClose: () => void }) {
  const { products, categories } = useAdmin();
  const [file, setFile] = useState<string>("");
  const [result, setResult] = useState<Plan | null>(null);

  const read = async (f: File | undefined) => {
    if (!f) return;
    setFile(f.name);
    setResult(plan(await f.text(), products, categories));
  };
  const added = result?.items.filter((x) => x.isNew) ?? [];
  const changed = result?.items.filter((x) => !x.isNew) ?? [];
  const { plan: mine, has } = usePlan();
  const room = roomFor(mine, products.length);
  const tooMany = added.length > room;

  if (!has("importProducts"))
    return (
      <Modal open onClose={onClose} title="Import products">
        <Locked feature="importProducts">Add or update all your products at once from Excel or Google Sheets.</Locked>
      </Modal>
    );

  return (
    <Modal
      open
      onClose={onClose}
      title="Import products"
      footer={
        <>
          <Btn variant="ghost" onClick={onClose}>
            Cancel
          </Btn>
          <Btn
            variant="primary"
            disabled={!result?.items.length || tooMany}
            onClick={() => (importProducts(result!.items.map(({ product, isNew }) => ({ product, isNew })), result!.newCategories), onClose())}
          >
            {result?.items.length ? `Import ${result.items.length} product${result.items.length === 1 ? "" : "s"}` : "Import"}
          </Btn>
        </>
      }
    >
      <div className="space-y-4 text-[14px]">
        <p className="text-muted">
          One row per product. A SKU that already exists updates that product; a new SKU adds one. Empty cells leave things as they are. Photos and variants aren&apos;t in the sheet.{" "}
          <button type="button" className="font-medium text-blue" onClick={() => saveCsv("products-template", toCsv([[...columns], ["SKU-001", "Example product", "One short line", "A few words about it.", "Category name", 149, "", 60, 20, 3, "Draft", "", "", "", "new, popular", 0.5, ""]]))}>
            Download a template
          </button>
        </p>

        <label className="flex cursor-pointer flex-col items-center justify-center gap-1 rounded-2xl border-[1.5px] border-dashed border-line px-4 py-7 text-center hover:bg-black/[0.02] dark:hover:bg-white/[0.04]">
          <input type="file" accept=".csv,text/csv" className="sr-only" onChange={(e) => read(e.target.files?.[0])} />
          <span className="font-semibold text-blue">{file ? "Choose another file" : "Choose a CSV file"}</span>
          <span className="text-[12.5px] text-muted">{file || "Save from Excel or Google Sheets as CSV"}</span>
        </label>

        {result && (
          <div className="space-y-3">
            {tooMany && (
              <Locked title={`${added.length} new products, but room for ${room}`} need="pro">
                {mine.name} takes up to {mine.products} products. Pro has no limit.
              </Locked>
            )}
            {result.items.length > 0 && (
              <p className="font-medium">
                {[added.length && `${added.length} new`, changed.length && `${changed.length} updated`].filter(Boolean).join(" · ")}
                {result.newCategories.length > 0 && <span className="font-normal text-muted"> · new categor{result.newCategories.length === 1 ? "y" : "ies"}: {result.newCategories.map((c) => c.name).join(", ")}</span>}
              </p>
            )}
            {result.items.length > 0 && (
              <ul className="a-scroll max-h-[200px] divide-y divide-[var(--line)] overflow-y-auto rounded-xl bg-black/[0.03] px-3 dark:bg-white/[0.05]">
                {result.items.map(({ product: p, isNew }) => (
                  <li key={p.code} className="flex items-center justify-between gap-3 py-2">
                    <span className="min-w-0 truncate">
                      <span className="font-mono text-[12.5px] text-muted">{p.code}</span> {p.name}
                    </span>
                    <span className="shrink-0 text-[12.5px] text-muted">
                      {isNew ? "New" : "Update"} · {rand(p.price)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
            {result.items.length === 0 && result.problems.length === 0 && <p className="text-muted">Nothing to change: the file matches your products.</p>}
            {result.problems.length > 0 && (
              <div className="rounded-xl bg-[#fff4e5] px-3 py-2.5 text-[13px] text-[#8a4b00] dark:bg-[#3a2a12] dark:text-[#fcd34d]">
                <p className="font-semibold">
                  {result.problems.length} row{result.problems.length === 1 ? "" : "s"} skipped
                </p>
                <ul className="a-scroll mt-1 max-h-[120px] space-y-0.5 overflow-y-auto">
                  {result.problems.map((m) => (
                    <li key={m}>{m}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    </Modal>
  );
}
