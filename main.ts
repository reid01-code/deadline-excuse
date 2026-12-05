// deadline-excuse: the excuse an AI coding agent gives for missing a deadline.
//
// One sentence, at most 30 words. This file keeps the sentence, sanity-checks
// it, writes it to entry.txt, and reads the file back to prove the bytes on
// disk are exactly what was intended. Node 22, standard library only.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const EXCUSE =
  "My context window ate the deadline, hallucinated a second one, and then confidently shipped a calendar invite to it instead of the code.";

const MAX_CHARS = 200;
const MAX_WORDS = 30;
const CLOSERS = [".", "!", "?"];

function complain(problem: string): never {
  throw new Error(`bad excuse: ${problem}`);
}

function wordCount(text: string): number {
  return text.split(/\s+/).filter(Boolean).length;
}

function checkExcuse(text: string): void {
  if (text.length === 0) complain("empty text");
  if (text.length > MAX_CHARS) complain(`too long: ${text.length} chars, cap ${MAX_CHARS}`);
  if (wordCount(text) > MAX_WORDS) complain(`too wordy: ${wordCount(text)} words, cap ${MAX_WORDS}`);
  if (text.includes("\n") || text.includes("\r")) complain("must be one line");
  if (text.trim() !== text) complain("stray whitespace at an end");
  if (text.includes("  ")) complain("double space inside");
  for (const ch of text) {
    if (ch.charCodeAt(0) < 0x20) complain("hidden control character");
  }
  if (!CLOSERS.includes(text.at(-1) ?? "")) complain("must finish with . ! or ?");
  const closersInside = [...text].filter((ch) => CLOSERS.includes(ch)).length;
  if (closersInside !== 1) complain("must be exactly one sentence");
  if (!/\bdeadline\b/i.test(text)) complain("must actually be about the deadline");
}

checkExcuse(EXCUSE);

const folder = process.env.MAKEFUN_OUTPUT_DIR ?? "out";
mkdirSync(folder, { recursive: true });
const filePath = resolve(folder, "entry.txt");
const payload = EXCUSE + "\n";
writeFileSync(filePath, payload, "utf8");

const backOnDisk = readFileSync(filePath, "utf8");
if (backOnDisk !== payload) {
  throw new Error("entry.txt differs from the excuse after writing");
}

console.log(EXCUSE);
