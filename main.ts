import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const inDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

const name = readdirSync(inDir).find((f) => f.endsWith(".in"));
const text = readFileSync(join(inDir, name), "latin1");

const counts = new Map();
const words = text.match(/[a-z]+/g);
if (words !== null) {
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    const c = counts.get(w);
    counts.set(w, c === undefined ? 1 : c + 1);
  }
}

const entries = Array.from(counts.entries());
entries.sort((a, b) => {
  if (b[1] !== a[1]) return b[1] - a[1];
  if (a[0] < b[0]) return -1;
  if (a[0] > b[0]) return 1;
  return 0;
});

let out = "";
const top = Math.min(10, entries.length);
for (let i = 0; i < top; i++) {
  out += entries[i][0] + " " + entries[i][1] + "\n";
}

mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, name.slice(0, -3) + ".out"), out);
