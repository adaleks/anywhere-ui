/**
 * CSV export and print helpers of `any-data-table`.
 */

const pad2 = (value: number) => String(value).padStart(2, "0");

/** Plain text of a cell value in an exported file. */
export function exportText(value: any): string {
  if (value === null || value === undefined) return "";
  if (value instanceof Date) {
    if (isNaN(value.getTime())) return "";
    const date = `${value.getFullYear()}-${pad2(value.getMonth() + 1)}-${pad2(value.getDate())}`;
    const hasTime = value.getHours() || value.getMinutes() || value.getSeconds();
    return hasTime ? `${date} ${pad2(value.getHours())}:${pad2(value.getMinutes())}` : date;
  }
  if (Array.isArray(value)) return value.map(exportText).join("; ");
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
}

/** A number-like text (amounts, phone numbers) may start with + or -. */
const NUMBER_LIKE = /^[+-]?[\d\s.,()$€£%]+$/;

/**
 * One CSV field (RFC 4180): quoted when it holds the separator, a quote, a
 * line break or edge spaces. Text that a spreadsheet would run as a formula
 * (`=`, `@`, a tab, or `+`/`-` before something other than a number) gets a
 * leading `'`.
 */
export function csvField(value: any, separator: string): string {
  let text = exportText(value);
  if (
    typeof value === "string" &&
    (/^[=@\t\r]/.test(text) || (/^[+-]/.test(text) && !NUMBER_LIKE.test(text)))
  ) {
    text = `'${text}`;
  }
  const quote =
    /["\r\n]/.test(text) || (separator && text.includes(separator)) || /^\s|\s$/.test(text);
  return quote ? `"${text.replace(/"/g, '""')}"` : text;
}

/** Saves `csv` as a file (with a byte order mark, so spreadsheet apps read UTF-8). */
export function downloadCsv(csv: string, filename: string) {
  if (
    typeof document === "undefined" ||
    typeof Blob === "undefined" ||
    typeof URL === "undefined" ||
    typeof URL.createObjectURL !== "function"
  ) {
    return;
  }
  const url = URL.createObjectURL(new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = /\.csv$/i.test(filename) ? filename : `${filename}.csv`;
  link.style.display = "none";
  document.body.appendChild(link);
  link.click();
  link.remove();
  // Revoked later: the browser reads the file after the click returns.
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}

const PRINT_STYLE_ID = "any-data-table-print-style";

/**
 * Page-level print rules used by `print()`: everything outside the printed
 * table is hidden, and its ancestors stop clipping or positioning it.
 */
function ensurePrintStyle() {
  if (document.getElementById(PRINT_STYLE_ID)) return;
  const style = document.createElement("style");
  style.id = PRINT_STYLE_ID;
  style.textContent = `@media print {
  [data-any-print-hidden] { display: none !important; }
  [data-any-print-path] {
    display: block !important; position: static !important; overflow: visible !important;
    width: auto !important; max-width: none !important; height: auto !important;
    min-height: 0 !important; max-height: none !important; margin: 0 !important;
    padding: 0 !important; border: 0 !important; box-shadow: none !important;
    transform: none !important; visibility: visible !important;
  }
  [data-any-printing] { display: block !important; visibility: visible !important; }
}`;
  document.head.appendChild(style);
}

const PRINT_KEEP = /^(HEAD|STYLE|LINK|SCRIPT|TEMPLATE)$/;

/**
 * Marks `element` for printing alone: its siblings and the siblings of every
 * ancestor are hidden in print. Returns the marked elements, for `unmarkPrint`.
 */
export function markPrint(element: HTMLElement): Element[] {
  if (typeof document === "undefined") return [];
  ensurePrintStyle();
  const marks: Element[] = [element];
  element.setAttribute("data-any-printing", "");
  let node: Element = element;
  while (node && node !== document.documentElement) {
    const parent = node.parentNode;
    if (!parent) break;
    Array.from((parent as ParentNode).children || []).forEach((sibling) => {
      if (sibling === node || PRINT_KEEP.test(sibling.tagName)) return;
      sibling.setAttribute("data-any-print-hidden", "");
      marks.push(sibling);
    });
    const next = parent instanceof ShadowRoot ? parent.host : parent;
    if (!(next instanceof Element) || next === document.documentElement) break;
    next.setAttribute("data-any-print-path", "");
    marks.push(next);
    node = next;
  }
  return marks;
}

/** Removes the marks set by `markPrint`. */
export function unmarkPrint(marks: Element[]) {
  marks.forEach((element) => {
    element.removeAttribute("data-any-printing");
    element.removeAttribute("data-any-print-hidden");
    element.removeAttribute("data-any-print-path");
  });
}
