"use client";

import { longDate } from "../when";
import { palette, themes } from "./brand";
import { readKit } from "./kit";
import { fileName, getState } from "./store";
import { xlsx, type Column } from "./xlsx";

/** Everything the admin downloads goes through here, so each file carries the store's name. */
function saveFile(name: string, data: BlobPart, type: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([data], { type }));
  a.download = `${fileName()}-${name}`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

export const saveCsv = (name: string, csv: string) => saveFile(`${name}.csv`, csv, "text/csv;charset=utf-8");

/** A spreadsheet in the store's colour. `what` is the file's title: "Orders". */
export function saveExcel(name: string, what: string, sub: string, columns: Column[], rows: (string | number)[][]) {
  const { brand, onBrand, soft } = palette(readKit().color, themes[0]);
  const data = xlsx({ store: getState().settings.store.name, title: what, sub: `${sub}  ·  Downloaded ${longDate(new Date())}`, colours: { brand, onBrand, soft }, columns, rows });
  saveFile(`${name}.xlsx`, data, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
}

export const today = () => new Date().toLocaleDateString("en-CA");
