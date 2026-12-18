import { readdirSync, readFileSync, writeFileSync } from "node:fs";

const inDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const name = readdirSync(inDir)[0];
const rows = JSON.parse(readFileSync(inDir + "/" + name, "utf8"));

const NEEDS_QUOTE = /[",\n\r]/;
const QUOTE = /"/g;

// Column names in first-seen order; colIndex maps a name to its index.
// A trie of key paths caches each path's column index, so repeated rows
// never rebuild or re-hash a dotted name. A dotted key and a nested path
// that spell the same column meet in colIndex when first seen.
const colNames = [];
const colIndex = Object.create(null);
const root = { c: Object.create(null), i: -1, n: "" };
const rowCells = new Array(rows.length);

function walk(obj, node, cells) {
  const kids = node.c;
  for (const k in obj) {
    const v = obj[k];
    let child = kids[k];
    if (child === undefined) {
      child = kids[k] = {
        c: Object.create(null),
        i: -1,
        n: node.n === "" ? k : node.n + "." + k,
      };
    }
    const tv = typeof v;
    if (tv === "object" && v !== null && !Array.isArray(v)) {
      walk(v, child, cells);
      continue;
    }
    let i = child.i;
    if (i < 0) {
      i = colIndex[child.n];
      if (i === undefined) {
        i = colNames.length;
        colIndex[child.n] = i;
        colNames.push(child.n);
      }
      child.i = i;
    }
    let cell;
    if (tv === "string") {
      cell = NEEDS_QUOTE.test(v) ? '"' + v.replace(QUOTE, '""') + '"' : v;
    } else if (tv === "number") cell = v + "";
    else if (tv === "boolean") cell = v ? "true" : "false";
    else if (v === null) cell = "";
    else {
      cell = JSON.stringify(v);
      if (NEEDS_QUOTE.test(cell)) cell = '"' + cell.replace(QUOTE, '""') + '"';
    }
    cells.push(i, cell);
  }
}

for (let r = 0; r < rows.length; r++) {
  const cells = [];
  walk(rows[r], root, cells);
  rowCells[r] = cells;
}

// Default sort is UTF-16 code-unit order, as required.
const sorted = colNames.slice().sort();
const ncols = sorted.length;
const pos = new Int32Array(ncols);
const header = new Array(ncols);
for (let j = 0; j < ncols; j++) {
  const s = sorted[j];
  pos[colIndex[s]] = j;
  header[j] = NEEDS_QUOTE.test(s) ? '"' + s.replace(QUOTE, '""') + '"' : s;
}

const parts = [header.join(","), "\n"];
const dense = new Array(ncols);
const commaCache = [""];
for (let r = 0; r < rowCells.length; r++) {
  const cells = rowCells[r];
  const nf = cells.length / 2;
  if (nf * 6 >= ncols) {
    // Dense row: place cells at their sorted positions and join.
    for (let t = 0; t < cells.length; t += 2) dense[pos[cells[t]]] = cells[t + 1];
    parts.push(dense.join(","), "\n");
    for (let t = 0; t < cells.length; t += 2) dense[pos[cells[t]]] = undefined;
    continue;
  }
  if (nf === 0) {
    parts.push(",".repeat(ncols - 1), "\n");
    continue;
  }
  // Sparse row: sort the few cells by sorted position (packed into one
  // number each) and emit runs of commas for the empty columns.
  const m = cells.length;
  const keys = new Float64Array(nf);
  for (let t = 0, j = 0; t < m; t += 2, j++) keys[j] = pos[cells[t]] * m + t;
  keys.sort();
  let prev = 0;
  let s = "";
  for (let j = 0; j < nf; j++) {
    const key = keys[j];
    const p = Math.floor(key / m);
    const gap = p - prev;
    if (gap) s += commaCache[gap] || (commaCache[gap] = ",".repeat(gap));
    else if (j) s += ",";
    s += cells[key - p * m + 1];
    prev = p;
  }
  const tail = ncols - 1 - prev;
  if (tail) s += commaCache[tail] || (commaCache[tail] = ",".repeat(tail));
  parts.push(s, "\n");
}

writeFileSync(outDir + "/" + name.slice(0, -3) + ".out", parts.join(""));
