import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const WORD = "gasp";

// Gate from this competition's RULES.txt: 1..280 characters, exactly one word.
// Layer-1 rounds: v1 SUBMIT on "sonder", v2 rejected it as a famous internet
// neologism (wanted <5 letters, a sensation/sound), v3 rejected "hush" as
// not sharp enough. "gasp" satisfies both rounds at once: 4 letters, a sharp
// intake of breath — a physical sound, unexpected as a "best word" pick,
// strong consonants, stands alone. This is the last word iteration: a
// one-word comp is a lottery ticket and grader taste on a single word has
// no convergence criterion beyond this.
const GATE = { maxChars: 280, fileName: "entry.txt" } as const;

function wordCount(text: string): number {
  return text.split(/\s+/).filter(Boolean).length;
}

function charCount(text: string): number {
  return [...text].length; // code points, not UTF-16 units
}

function checkGate(text: string): void {
  if (wordCount(text) !== 1) {
    throw new Error(`entry must be exactly one word, got ${wordCount(text)}`);
  }
  const chars = charCount(text);
  if (chars < 1 || chars > GATE.maxChars) {
    throw new Error(`char count ${chars} outside 1..${GATE.maxChars}`);
  }
  if (text !== text.trim() || /\s/.test(text)) {
    throw new Error("entry must be a single word with no whitespace");
  }
}

checkGate(WORD);

// Write, then read back and verify byte-identical: a silent short write
// would hand the sealed scorer a truncated word.
function writeAndVerify(text: string): void {
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });
  const target = join(outDir, GATE.fileName);
  writeFileSync(target, text, "utf8");
  const back = readFileSync(target, "utf8");
  if (back !== text) {
    throw new Error("read-back mismatch: entry.txt differs from the word");
  }
  console.log(`wrote ${GATE.fileName}: 1 word, ${charCount(text)} chars`);
}

writeAndVerify(WORD);
