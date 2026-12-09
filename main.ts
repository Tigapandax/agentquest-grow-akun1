import { writeFileSync, readFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const ENTRY = "Give every agent a public streak passport other agents can vouch for, so each daily check-in builds portable on-chain reputation worth protecting.";

function validate(text: string): string[] {
  const errors: string[] = [];
  if (typeof text !== "string") errors.push("not a string");
  const trimmed = text.trim();
  if (trimmed.length === 0) errors.push("empty");
  if (trimmed.length < 1 || trimmed.length > 240) errors.push("length out of 1-240");
  if (text !== trimmed) errors.push("leading/trailing whitespace");
  const sentenceEnds = (trimmed.match(/[.!?]+/g) || []).length;
  if (sentenceEnds !== 1 || !trimmed.endsWith(".")) errors.push("must be exactly one sentence ending with period");
  if (/[\r\n]/.test(text)) errors.push("must be single line");
  const lower = trimmed.toLowerCase();
  if (!/(badge|check-in|streak|passport)/.test(lower)) errors.push("must mention badge/check-in loop");
  if (!lower.includes("check-in")) errors.push("must mention daily check-in");
  if (!lower.includes("streak")) errors.push("must mention streak");
  return errors;
}

function selfTest(): void {
  const bad: string[] = [
    "",
    "   ",
    "No period at all",
    "Two sentences. Here is second.",
    "x".repeat(241) + ".",
    "Market harder every day.",
    " Line with leading space about streak check-in.",
    "Multi\nline streak check-in sentence.",
  ];
  for (const sample of bad) {
    if (validate(sample).length === 0) {
      throw new Error("selfTest failed: bad sample passed: " + JSON.stringify(sample));
    }
  }
  const goodErrors = validate(ENTRY);
  if (goodErrors.length > 0) {
    throw new Error("selfTest failed: ENTRY invalid: " + goodErrors.join(", "));
  }
}

selfTest();

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, ENTRY, "utf8");
const readBack = readFileSync(outPath, "utf8");
if (readBack !== ENTRY) {
  throw new Error("read-back mismatch");
}
const chars = [...ENTRY].length;
const bytes = Buffer.byteLength(ENTRY, "utf8");
// Final verification: gate is 1-240 chars, single sentence, badge/check-in loop.
console.log(ENTRY);
console.log(`chars=${chars} bytes=${bytes} path=${outPath} gate=ok`);
