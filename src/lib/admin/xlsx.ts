/**
 * Writes a formatted Excel file in the store's colour: its name across the top, headings that
 * stay in view, real numbers and dates, and totals. No library needed: an .xlsx is a zip of small
 * XML files. Pure, so the tests run it.
 */

export type Column = { label: string; width: number; type?: "text" | "money" | "whole" | "date"; total?: boolean };
export type Sheet = {
  store: string;
  title: string;
  sub: string;
  colours: { brand: string; onBrand: string; soft: string }; // #rrggbb
  columns: Column[];
  rows: (string | number)[][]; // dates as ISO strings
};

const esc = (s: string) =>
  s
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f￾￿]/g, "")
    .replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
const argb = (hex: string) => `FF${hex.slice(1).toUpperCase()}`;

/** 0 → A, 26 → AA */
export function columnName(i: number): string {
  return (i >= 26 ? columnName(Math.floor(i / 26) - 1) : "") + String.fromCharCode(65 + (i % 26));
}

/** The day as Excel counts it, in the reader's own time zone. */
function excelDay(iso: string) {
  const d = new Date(iso);
  return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86_400_000 + 25_569;
}

const style = { title: 1, sub: 2, head: 3, headRight: 4, text: 5, money: 6, whole: 7, date: 8, totalText: 9, totalMoney: 10, totalWhole: 11 };

function styles({ brand, onBrand, soft }: Sheet["colours"]) {
  const font = (size: number, colour: string, bold = false) => `<font>${bold ? "<b/>" : ""}<sz val="${size}"/><color rgb="${argb(colour)}"/><name val="Arial"/><family val="2"/></font>`;
  const fill = (colour: string) => `<fill><patternFill patternType="solid"><fgColor rgb="${argb(colour)}"/><bgColor indexed="64"/></patternFill></fill>`;
  const xf = (num: number, f: number, fl: number, b: number, across = "left", pad = 1) =>
    `<xf numFmtId="${num}" fontId="${f}" fillId="${fl}" borderId="${b}" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="${across}" vertical="center" indent="${pad}"/></xf>`;
  return `<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><numFmts count="2"><numFmt numFmtId="164" formatCode="&quot;R&quot;#,##0.00"/><numFmt numFmtId="165" formatCode="d mmm yyyy"/></numFmts><fonts count="5">${font(10, "#1d1d1f")}${font(18, onBrand, true)}${font(10, onBrand)}${font(10, "#1d1d1f", true)}${font(10, "#1d1d1f", true)}</fonts><fills count="4"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>${fill(brand)}${fill(soft)}</fills><borders count="3"><border><left/><right/><top/><bottom/><diagonal/></border><border><left/><right/><top/><bottom style="thin"><color rgb="FFE5E5EA"/></bottom><diagonal/></border><border><left/><right/><top style="medium"><color rgb="${argb(brand)}"/></top><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="12"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>${xf(0, 1, 2, 0)}${xf(0, 2, 2, 0)}${xf(0, 3, 3, 0)}${xf(0, 3, 3, 0, "right")}${xf(0, 0, 0, 1)}${xf(164, 0, 0, 1, "right")}${xf(1, 0, 0, 1, "right")}${xf(165, 0, 0, 1)}${xf(0, 4, 0, 2)}${xf(164, 4, 0, 2, "right")}${xf(1, 4, 0, 2, "right")}</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;
}

const top = 4; // the header row

/** As a table, Excel shows the headings in place of A, B, C once you scroll past them. No filter buttons: they cover the headings. */
const tableXml = ({ columns, rows }: Sheet) =>
  `<table xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" id="1" name="Table1" displayName="Table1" ref="A${top}:${columnName(columns.length - 1)}${top + rows.length}" totalsRowShown="0"><tableColumns count="${columns.length}">${columns.map((c, i) => `<tableColumn id="${i + 1}" name="${esc(c.label)}"/>`).join("")}</tableColumns></table>`;

function sheetXml({ store, title, sub, columns, rows }: Sheet) {
  const text = (ref: string, v: string, s: number) => (v === "" ? `<c r="${ref}" s="${s}"/>` : `<c r="${ref}" s="${s}" t="inlineStr"><is><t xml:space="preserve">${esc(v)}</t></is></c>`);
  const number = (ref: string, v: number, s: number) => `<c r="${ref}" s="${s}"><v>${v}</v></c>`;
  const right = (c: Column) => c.type === "money" || c.type === "whole";
  // the colour runs across every column, not only the first
  const band = (row: number, v: string, s: number, high: number) => `<row r="${row}" ht="${high}" customHeight="1">${columns.map((_, i) => text(`${columnName(i)}${row}`, i ? "" : v, s)).join("")}</row>`;
  const cells = rows.map((r, n) => {
    const at = top + 1 + n;
    return `<row r="${at}" ht="20" customHeight="1">${columns
      .map((c, i) => {
        const v = r[i] ?? "";
        const ref = `${columnName(i)}${at}`;
        if (v === "") return text(ref, "", style.text);
        if (c.type === "date") return number(ref, excelDay(String(v)), style.date);
        return typeof v === "number" ? number(ref, v, c.type === "money" ? style.money : style.whole) : text(ref, v, style.text);
      })
      .join("")}</row>`;
  });
  const end = top + rows.length;
  const totals = columns.some((c) => c.total) && rows.length > 0;
  // formulas, so the totals follow when someone filters or edits the sheet
  const foot = totals
    ? `<row r="${end + 1}" ht="24" customHeight="1">${columns
        .map((c, i) => {
          const L = columnName(i);
          if (!c.total) return text(`${L}${end + 1}`, i ? "" : "Total", style.totalText);
          const cents = rows.reduce((t, r) => t + Math.round(Number(r[i] || 0) * 100), 0);
          return `<c r="${L}${end + 1}" s="${c.type === "money" ? style.totalMoney : style.totalWhole}"><f>SUBTOTAL(109,${L}${top + 1}:${L}${end})</f><v>${cents / 100}</v></c>`;
        })
        .join("")}</row>`
    : "";
  return `<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheetPr><pageSetUpPr fitToPage="1"/></sheetPr><sheetViews><sheetView showGridLines="0" workbookViewId="0"><selection activeCell="A${top + 1}" sqref="A${top + 1}"/></sheetView></sheetViews><cols>${columns
    .map((c, i) => `<col min="${i + 1}" max="${i + 1}" width="${c.width}" customWidth="1"/>`)
    .join("")}</cols><sheetData>${band(1, store, style.title, 38)}${band(2, `${title}  ·  ${sub}`, style.sub, 22)}<row r="3" ht="10" customHeight="1"/><row r="${top}" ht="24" customHeight="1">${columns
    .map((c, i) => text(`${columnName(i)}${top}`, c.label, right(c) ? style.headRight : style.head))
    .join("")}</row>${cells.join("")}${foot}</sheetData><pageMargins left="0.4" right="0.4" top="0.5" bottom="0.5" header="0.3" footer="0.3"/><pageSetup paperSize="9" orientation="landscape" fitToWidth="1" fitToHeight="0"/>${rows.length ? '<tableParts count="1"><tablePart r:id="rId1"/></tableParts>' : ""}</worksheet>`;
}

/* ---------- the zip ---------- */

const crcTable = Array.from({ length: 256 }, (_, n) => {
  for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1;
  return n >>> 0;
});
function crc32(data: Uint8Array) {
  let c = 0xffffffff;
  for (const b of data) c = crcTable[(c ^ b) & 255] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function zip(files: [name: string, xml: string][]): Uint8Array<ArrayBuffer> {
  const enc = new TextEncoder();
  const parts: Uint8Array[] = [];
  const list: Uint8Array[] = [];
  let at = 0;
  const head = (size: number, set: (v: DataView) => void, name: Uint8Array) => {
    const b = new Uint8Array(size + name.length);
    set(new DataView(b.buffer));
    b.set(name, size);
    return b;
  };
  for (const [path, xml] of files) {
    const name = enc.encode(path);
    const data = enc.encode(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n${xml}`);
    const crc = crc32(data);
    const shared = (v: DataView, o: number) => {
      v.setUint16(o, 20, true); // version
      v.setUint16(o + 2, 0x0800, true); // names are UTF-8
      v.setUint16(o + 8, 0x21, true); // 1 January 1980: the file keeps no time of its own
      v.setUint32(o + 10, crc, true);
      v.setUint32(o + 14, data.length, true);
      v.setUint32(o + 18, data.length, true);
      v.setUint16(o + 22, name.length, true);
    };
    const local = head(30, (v) => (v.setUint32(0, 0x04034b50, true), shared(v, 4)), name);
    list.push(head(46, (v) => (v.setUint32(0, 0x02014b50, true), v.setUint16(4, 20, true), shared(v, 6), v.setUint32(42, at, true)), name));
    parts.push(local, data);
    at += local.length + data.length;
  }
  const size = list.reduce((t, x) => t + x.length, 0);
  const end = new Uint8Array(22);
  const v = new DataView(end.buffer);
  v.setUint32(0, 0x06054b50, true);
  v.setUint16(8, files.length, true);
  v.setUint16(10, files.length, true);
  v.setUint32(12, size, true);
  v.setUint32(16, at, true);
  const out = new Uint8Array(at + size + 22);
  let o = 0;
  for (const p of [...parts, ...list, end]) {
    out.set(p, o);
    o += p.length;
  }
  return out;
}

export function xlsx(s: Sheet) {
  const pkg = "http://schemas.openxmlformats.org/package/2006";
  const rel = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
  const type = "application/vnd.openxmlformats-officedocument.spreadsheetml";
  const tab = esc(s.title.replace(/[\\/?*[\]:]/g, " ").slice(0, 31));
  return zip([
    ["[Content_Types].xml", `<Types xmlns="${pkg}/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${type}.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="${type}.worksheet+xml"/>${s.rows.length ? `<Override PartName="/xl/tables/table1.xml" ContentType="${type}.table+xml"/>` : ""}<Override PartName="/xl/styles.xml" ContentType="${type}.styles+xml"/></Types>`],
    ["_rels/.rels", `<Relationships xmlns="${pkg}/relationships"><Relationship Id="rId1" Type="${rel}/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
    ["xl/workbook.xml", `<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="${rel}"><bookViews><workbookView activeTab="0"/></bookViews><sheets><sheet name="${tab}" sheetId="1" r:id="rId1"/></sheets><definedNames><definedName name="_xlnm.Print_Titles" localSheetId="0">'${tab.replace(/'/g, "''")}'!$4:$4</definedName></definedNames></workbook>`],
    ["xl/_rels/workbook.xml.rels", `<Relationships xmlns="${pkg}/relationships"><Relationship Id="rId1" Type="${rel}/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="${rel}/styles" Target="styles.xml"/></Relationships>`],
    ["xl/styles.xml", styles(s.colours)],
    ["xl/worksheets/sheet1.xml", sheetXml(s)],
    ...(s.rows.length
      ? ([
          ["xl/worksheets/_rels/sheet1.xml.rels", `<Relationships xmlns="${pkg}/relationships"><Relationship Id="rId1" Type="${rel}/table" Target="../tables/table1.xml"/></Relationships>`],
          ["xl/tables/table1.xml", tableXml(s)],
        ] as [string, string][])
      : []),
  ]);
}
