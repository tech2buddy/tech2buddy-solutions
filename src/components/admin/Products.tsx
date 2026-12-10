"use client";

import { Locked, usePlan } from "./Plan";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import {
  deleteCategory,
  lowStock,
  onSale,
  rand,
  saveCategory,
  setProductStatus,
  useAdmin,
} from "@/lib/admin/store";
import type { AdminProduct, Category } from "@/lib/admin/types";
import { to } from "@/lib/admin/place";
import { exportProducts, ImportDialog } from "./ProductCsv";
import { StockHistory } from "./StockHistory";
import {
  ActionSheet,
  BarIcon,
  Btn,
  Card,
  Empty,
  ScrollArea,
  Field,
  inputCls,
  Modal,
  Page,
  Pill,
  plus,
  Tabs,
  Thumb,
} from "./ui";

type View =
  "all" | "active" | "draft" | "archived" | "specials" | "stock" | "history" | "categories";

function StockText({ p }: { p: AdminProduct }) {
  const n = p.variants?.length;
  const of = n ? ` · ${n} variants` : "";
  if (p.trackStock === false) return <span>Not tracked{of}</span>;
  // with variants, flag the one that's running out (Shopify shows stock per variant)
  const v = p.variants?.length ? [...p.variants].sort((a, b) => a.stock - b.stock)[0] : undefined;
  if (v && v.stock <= p.lowStockAt)
    return (
      <span className={`font-medium ${v.stock <= 0 ? "text-[#b42318] dark:text-[#ffb4ab]" : "text-[#8a5300] dark:text-[#fcd34d]"}`}>
        {v.values.join(" / ")} {v.stock <= 0 ? "sold out" : `${v.stock} left`}
        {of}
      </span>
    );
  if (p.stock <= 0)
    return (
      <span className="font-medium text-[#b42318] dark:text-[#ffb4ab]">
        Sold out{of}
      </span>
    );
  if (p.stock <= p.lowStockAt)
    return (
      <span className="font-medium text-[#8a5300] dark:text-[#fcd34d]">
        {p.stock} left{of}
      </span>
    );
  return (
    <span>
      {p.stock} in stock{of}
    </span>
  );
}

const statusPill = (s: AdminProduct["status"]) =>
  s === "active" ? (
    <Pill tone="green">Active</Pill>
  ) : s === "draft" ? (
    <Pill tone="blue">Draft</Pill>
  ) : (
    <Pill>Archived</Pill>
  );

export default function Products() {
  const { products, categories } = useAdmin();
  const params = useSearchParams();
  const router = useRouter();
  const view = (params.get("view") as View) || "all";
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("");
  const [importing, setImporting] = useState(false);
  const { has } = usePlan();
  const [picked, setPicked] = useState<string[]>([]);

  const tests: Record<
    Exclude<View, "categories" | "history">,
    (p: AdminProduct) => boolean
  > = {
    all: (p) => p.status !== "archived",
    active: (p) => p.status === "active",
    draft: (p) => p.status === "draft",
    archived: (p) => p.status === "archived",
    specials: (p) =>
      !!p.compareAt && p.compareAt > p.price && p.status !== "archived",
    stock: (p) => p.status === "active" && lowStock(p),
  };
  const setView = (v: View) => (
    router.replace(
      v === "all" ? to("/products") : to(`/products?view=${v}`),
      { scroll: false },
    ),
    setPicked([])
  );
  const catName = (id: string) =>
    categories.find((c) => c.id === id)?.name ?? "No category";

  const term = q.trim().toLowerCase();
  const list =
    view === "categories" || view === "history"
      ? []
      : products.filter(
          (p) =>
            tests[view](p) &&
            (!cat || p.category === cat) &&
            (!term ||
              p.name.toLowerCase().includes(term) ||
              p.code.toLowerCase().includes(term)),
        );
  const all = list.length > 0 && list.every((p) => picked.includes(p.code));

  return (
    <Page
      title="Products"
      sub={`${products.filter((p) => p.status === "active").length} active in the store`}
      phoneAction={
        <>
          <ActionSheet
            items={[
              ...(has("csv")
                ? [
                    { label: "Import from spreadsheet", onClick: () => setImporting(true) },
                    { label: "Export to spreadsheet", onClick: () => exportProducts(products, categories) },
                  ]
                : []),
              ...(has("bulkEdit") ? [{ label: "Bulk edit these products", onClick: () => router.push(to(`/products/bulk?codes=${list.map((p) => encodeURIComponent(p.code)).join(",")}`)) }] : []),
              { label: "Stock history", onClick: () => setView("history") },
              { label: "Categories", onClick: () => setView("categories") },
            ]}
          />
          <BarIcon label="Add product" href={to("/products/edit?new=1")} d={plus} />
        </>
      }
      actions={
        <>
          {has("csv") && (
            <>
              <Btn onClick={() => setImporting(true)}>Import</Btn>
              <Btn onClick={() => exportProducts(products, categories)}>Export</Btn>
            </>
          )}
          <Btn onClick={() => setView("categories")}>Categories</Btn>
          <Btn variant="primary" href={to("/products/edit?new=1")}>
            Add product
          </Btn>
        </>
      }
    >
      <Card flush>
        <div className="space-y-3 border-b border-line p-3 md:p-4">
          <Tabs
            value={view}
            onChange={setView}
            items={[
              { v: "all", label: "All" },
              {
                v: "active",
                label: "Active",
                n: products.filter(tests.active).length,
              },
              {
                v: "draft",
                label: "Draft",
                n: products.filter(tests.draft).length,
              },
              {
                v: "specials",
                label: "Specials",
                n: products.filter(tests.specials).length,
              },
              {
                v: "stock",
                label: "Low stock",
                n: products.filter(tests.stock).length,
              },
              {
                v: "archived",
                label: "Archived",
                n: products.filter(tests.archived).length,
              },
              { v: "categories", label: "Categories", n: categories.length },
              { v: "history", label: "Stock history" },
            ]}
          />
          {view !== "categories" && view !== "history" && (
            <div className="flex gap-2">
              <input
                className={inputCls}
                placeholder="Search products"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                aria-label="Search products"
              />
              <select
                className={`${inputCls} !w-[38%] shrink-0 sm:!w-48`}
                value={cat}
                onChange={(e) => setCat(e.target.value)}
                aria-label="Category"
              >
                <option value="">Category</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          )}
          {picked.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 text-[13px]">
              <span className="font-medium">{picked.length} selected</span>
              {has("bulkEdit") && (
                <Btn variant="primary" href={to(`/products/bulk?codes=${picked.map(encodeURIComponent).join(",")}`)}>
                  Bulk edit
                </Btn>
              )}
              <Btn
                onClick={() => (
                  setProductStatus(picked, "active"),
                  setPicked([])
                )}
              >
                Make active
              </Btn>
              <Btn
                onClick={() => (
                  setProductStatus(picked, "draft"),
                  setPicked([])
                )}
              >
                Hide (draft)
              </Btn>
              <Btn
                onClick={() => (
                  setProductStatus(picked, "archived"),
                  setPicked([])
                )}
              >
                Archive
              </Btn>
            </div>
          )}
        </div>

        {view === "categories" ? (
          <Categories />
        ) : view === "history" ? (
          has("stockHistory") ? <StockHistory /> : <div className="p-4"><Locked feature="stockHistory">See every stock change: sold, received, returned, counted. Part of Grow, from R149 a month.</Locked></div>
        ) : list.length === 0 ? (
          <Empty>
            {view === "specials"
              ? "No specials running. Open a product and set a “was” price to start one."
              : "No products here."}
          </Empty>
        ) : (
          <ScrollArea>
            <ul className="divide-y divide-[var(--line)]">
              <li className="sticky top-0 z-[1] hidden items-center gap-3 bg-white px-4 py-2 text-[12.5px] text-muted md:flex md:px-5">
                <input
                  type="checkbox"
                  aria-label="Select all"
                  checked={all}
                  onChange={() => setPicked(all ? [] : list.map((p) => p.code))}
                />
                <span className="ml-[52px] flex-1">Product</span>
                <span className="w-24">Status</span>
                <span className="w-28">Stock</span>
                <span className="w-28">Category</span>
                <span className="w-24 text-right">Price</span>
              </li>
              {list.map((p) => (
                <li
                  key={p.code}
                  className="flex items-center gap-3 px-4 py-2.5 hover:bg-black/[0.025] md:px-5"
                >
                  <input
                    type="checkbox"
                    aria-label={`Select ${p.name}`}
                    checked={picked.includes(p.code)}
                    onChange={() =>
                      setPicked((x) =>
                        x.includes(p.code)
                          ? x.filter((c) => c !== p.code)
                          : [...x, p.code],
                      )
                    }
                  />
                  <Link
                    href={to(`/products/edit?code=${encodeURIComponent(p.code)}`)}
                    className="flex min-w-0 flex-1 items-center gap-3"
                  >
                    <Thumb image={p.image} name={p.name} />
                    <span className="min-w-0">
                      <span className="block truncate text-[14px] font-medium">
                        {p.name}
                      </span>
                      <span className="block truncate text-[12.5px] text-muted md:hidden">
                        {statusPill(p.status)} <StockText p={p} />
                      </span>
                      <span className="hidden text-[12.5px] text-muted md:block">
                        {p.code}
                      </span>
                    </span>
                  </Link>
                  <span className="hidden w-24 md:block">
                    {statusPill(p.status)}
                  </span>
                  <span className="hidden w-28 text-[13.5px] md:block">
                    <StockText p={p} />
                  </span>
                  <span className="hidden w-28 truncate text-[13.5px] text-muted md:block">
                    {catName(p.category)}
                  </span>
                  <span className="w-24 text-right text-[14px]">
                    <span className="font-medium">
                      {p.variants?.length ? "from " : ""}
                      {rand(p.price)}
                    </span>
                    {onSale(p) && (
                      <span className="block text-[12px] text-muted line-through">
                        {rand(p.compareAt!)}
                      </span>
                    )}
                  </span>
                </li>
              ))}
            </ul>
          </ScrollArea>
        )}
      </Card>
      {importing && <ImportDialog onClose={() => setImporting(false)} />}
    </Page>
  );
}

function Categories() {
  const { categories, products } = useAdmin();
  const [edit, setEdit] = useState<Category | null>(null);
  const [isNew, setIsNew] = useState(false);
  const count = (id: string) =>
    products.filter((p) => p.category === id && p.status !== "archived").length;

  return (
    <>
      <ScrollArea>
        <ul className="divide-y divide-[var(--line)]">
          {categories.map((c) => (
            <li
              key={c.id}
              className="flex items-center gap-3 px-4 py-3 md:px-5"
            >
              <div className="min-w-0 flex-1">
                <p className="text-[14px] font-medium">{c.name}</p>
                <p className="truncate text-[12.5px] text-muted">
                  {c.description || "No description"}
                </p>
              </div>
              <span className="text-[13px] text-muted">
                {count(c.id)} product{count(c.id) === 1 ? "" : "s"}
              </span>
              <Btn
                variant="ghost"
                onClick={() => (setIsNew(false), setEdit(c))}
              >
                Edit
              </Btn>
            </li>
          ))}
          <li className="flex items-center gap-3 px-4 py-3 md:px-5">
            <div className="min-w-0 flex-1">
              <p className="text-[14px] font-medium">Specials</p>
              <p className="text-[12.5px] text-muted">
                Automatic: every product with a “was” price running right now
              </p>
            </div>
            <span className="text-[13px] text-muted">
              {
                products.filter((p) => onSale(p) && p.status === "active")
                  .length
              }{" "}
              products
            </span>
          </li>
        </ul>
      </ScrollArea>
      <div className="border-t border-line p-3 md:p-4">
        <Btn
          onClick={() => (
            setIsNew(true),
            setEdit({ id: "", name: "", description: "" })
          )}
        >
          Add category
        </Btn>
      </div>
      {edit && (
        <CategoryDialog
          c={edit}
          isNew={isNew}
          used={count(edit.id)}
          onClose={() => setEdit(null)}
        />
      )}
    </>
  );
}

function CategoryDialog({
  c,
  isNew,
  used,
  onClose,
}: {
  c: Category;
  isNew: boolean;
  used: number;
  onClose: () => void;
}) {
  const { categories } = useAdmin();
  const [name, setName] = useState(c.name);
  const [description, setDescription] = useState(c.description);
  const id = isNew
    ? name
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")
    : c.id;
  const taken = isNew && categories.some((x) => x.id === id);
  return (
    <Modal
      open
      onClose={onClose}
      title={isNew ? "Add category" : `Edit ${c.name}`}
      footer={
        <>
          {!isNew && (
            <Btn
              variant="danger"
              className="mr-auto"
              disabled={used > 0}
              title={
                used > 0
                  ? "Move its products to another category first"
                  : undefined
              }
              onClick={() => (deleteCategory(c.id), onClose())}
            >
              Delete
            </Btn>
          )}
          <Btn variant="ghost" onClick={onClose}>
            Cancel
          </Btn>
          <Btn
            variant="primary"
            disabled={!name.trim() || taken}
            onClick={() => (
              saveCategory(
                { id, name: name.trim(), description: description.trim() },
                isNew,
              ),
              onClose()
            )}
          >
            Save
          </Btn>
        </>
      }
    >
      <div className="space-y-3">
        <Field
          label="Name"
          hint={
            taken ? "There's already a category with this name." : undefined
          }
        >
          <input
            className={inputCls}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Gaming"
            autoFocus
          />
        </Field>
        <Field
          label="Description"
          hint="Shown at the top of the category in the shop."
        >
          <textarea
            className={`${inputCls} h-20 py-2`}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </Field>
        {!isNew && used > 0 && (
          <p className="text-[12.5px] text-muted">
            To delete it, first move its {used} product{used === 1 ? "" : "s"}{" "}
            to another category.
          </p>
        )}
      </div>
    </Modal>
  );
}
