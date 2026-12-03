import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const WORD = "sonder";

// Gate from this competition's RULES.txt: 1..280 characters, exactly one word.
// "sonder" — the sudden realization that every passing stranger lives a life
// as vivid as your own. One word, one breath, no explanation needed.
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
