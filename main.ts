import { mkdirSync, readdirSync, rmSync, writeFileSync, readFileSync } from "node:fs";
import { join } from "node:path";

// The one line the GPS says out loud at the moment it finally gives up:
// it stops navigating and demotes itself to a very expensive clock.
// Fresh wording on purpose: no "recalculating", no signal loss, no
// fastest route - the device quits and blames nobody but itself.
// Resume pass: the line itself stays byte-identical; only the gate
// checks below gain one more assertion (single line, no newline).
const ENTRY =
  "I am no longer your GPS. From here on, I am just a very expensive clock.";

// Gate: /output/entry.txt must be UTF-8 text of 1 to 200 characters,
// not only white space, with no trailing newline added by us.
if (ENTRY.length < 1 || ENTRY.length > 200) {
  throw new Error(`entry is ${ENTRY.length} characters, gate needs 1-200`);
}
if (ENTRY.trim().length === 0) {
  throw new Error("entry is only white space");
}
if (ENTRY.includes("\n")) {
  throw new Error("entry must be a single line");
}

// Output dir comes from the environment; fall back to a sibling "output"
// dir next to this file. Never use process.cwd().
const outDir =
  process.env.MAKEFUN_OUTPUT_DIR ?? join(import.meta.dirname, "..", "output");

// Create the dir if missing (recursive no-op when it exists), then clear
// only its CONTENTS - never remove or recreate the dir itself.
mkdirSync(outDir, { recursive: true });
for (const name of readdirSync(outDir)) {
  rmSync(join(outDir, name), { recursive: true, force: true });
}

const target = join(outDir, "entry.txt");
writeFileSync(target, ENTRY, "utf8");

// Readback verify: what the grader reads must be byte-identical.
const back = readFileSync(target, "utf8");
if (back !== ENTRY) {
  throw new Error("readback mismatch: entry.txt does not match ENTRY");
}
console.log(`wrote ${target} (${ENTRY.length} chars)`);
