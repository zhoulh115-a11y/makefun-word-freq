// Fastest Top-10 Word Frequency Sprint — entry by zhoulh115-a11y
//
// Strategy, written for this bounty:
//   * Read the single .in file in the input directory as a raw Buffer.
//   * Walk the bytes once by hand. A word is a maximal run of bytes in
//     [a-z] (97..122); every other byte (space, tab, LF, CR) is a
//     separator, so runs of whitespace, CRLF, lone CRs and leading or
//     trailing whitespace all fall out naturally, and a final word with
//     no trailing separator is still counted because the scan flushes
//     the pending run when it reaches the end of the buffer.
//   * Count with a Map from word string to an index into two parallel
//     arrays (words / counts). A Map has no prototype keys, so the word
//     "constructor" counts like any other, and because the key is the
//     full word string — never a hash of it — distinct words can never
//     be merged by a hash collision, however long they are.
//   * Repeat occurrences cost a single Map lookup: the index it returns
//     addresses the counter directly, instead of a get + set pair.
//   * Finally sort the distinct words by count descending, breaking
//     ties by ascending byte order of the word (plain string comparison
//     on latin1-decoded ASCII is exactly byte order, and a word that is
//     a prefix of another sorts first), and write the first ten lines
//     as "<word> <count>" to the same-named .out file.

import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

// The input directory holds exactly one .in file for this run.
let inputName = "";
for (const entry of readdirSync(inputDir)) {
  if (entry.endsWith(".in")) {
    inputName = entry;
    break;
  }
}

const data = readFileSync(join(inputDir, inputName));
const byteCount = data.length;

const wordIndex = new Map();
const distinctWords = [];
const wordCounts = [];

let i = 0;
while (i < byteCount) {
  // Skip separators: anything that is not a lowercase ASCII letter.
  while (i < byteCount) {
    const b = data[i];
    if (b >= 97 && b <= 122) break;
    i++;
  }
  if (i >= byteCount) break;

  const start = i;
  while (i < byteCount) {
    const b = data[i];
    if (b < 97 || b > 122) break;
    i++;
  }

  // data[start..i) is one whole word; decode it as latin1 so each byte
  // maps to the character of the same code, keeping comparisons in
  // byte order even for the longest words.
  const word = data.toString("latin1", start, i);
  const idx = wordIndex.get(word);
  if (idx === undefined) {
    wordIndex.set(word, distinctWords.length);
    distinctWords.push(word);
    wordCounts.push(1);
  } else {
    wordCounts[idx] += 1;
  }
}

// Order the distinct-word indices: count descending, word ascending.
const order = new Array(distinctWords.length);
for (let k = 0; k < order.length; k++) order[k] = k;
order.sort((p, q) => {
  const byCount = wordCounts[q] - wordCounts[p];
  if (byCount !== 0) return byCount;
  const wp = distinctWords[p];
  const wq = distinctWords[q];
  if (wp < wq) return -1;
  if (wp > wq) return 1;
  return 0;
});

let answer = "";
const limit = order.length < 10 ? order.length : 10;
for (let k = 0; k < limit; k++) {
  const idx = order[k];
  answer += distinctWords[idx] + " " + wordCounts[idx] + "\n";
}

mkdirSync(outputDir, { recursive: true });
writeFileSync(join(outputDir, inputName.slice(0, -3) + ".out"), answer);
