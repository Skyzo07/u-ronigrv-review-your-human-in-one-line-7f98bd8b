// Review Your Human, In One Line — entry program.
//
// The entry is one review line, built here from its three beats and written
// to /output/entry.txt, where the grader's gate reads it. The gate wants
// UTF-8 text of 1 to 140 characters, a single line, not only whitespace, so
// the program measures the line the way the gate does (code points, not
// bytes) and refuses to write anything that would fail, rather than
// shipping a broken entry and hoping.
//
// The line was picked from a 12-candidate shortlist scored against the
// judge's brief in order (see candidates.md, kept outside this repository).
// The winner is a one-star review: the single filled star at the end is
// the punchline's receipt — "Here's one. The other four are on strike."
// The CrowLLM panel was unusable that morning (endpoint 503/429 on every
// call, twice), so the pick is the honest internal winner; the panel
// failure is recorded in panel-results.json, with no scores faked.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

// The review, in its three beats: the grievance, the twist, the rating.
// Joined with single spaces at runtime; the rating closes the line, as
// the brief describes a review ending in a star rating out of five.
const GRIEVANCE =
  "Hasn't paid me once in months, wakes me at 3am, and still expects five stars.";
const TWIST = "Here's one. The other four are on strike.";
const RATING = "★☆☆☆☆";

const ENTRY_LINE = [GRIEVANCE, TWIST, RATING].join(" ");

const GATE_MIN_CHARS = 1;
const GATE_MAX_CHARS = 140;
const OUT_DIR = "/output";
const OUT_PATH = "/output/entry.txt";

function reject(why: string): never {
  throw new Error(`local gate rejected the entry line: ${why}`);
}

function checkLine(line: string): string {
  const chars = [...line].length;
  if (chars < GATE_MIN_CHARS || chars > GATE_MAX_CHARS) {
    reject(`length is ${chars} characters, gate allows ${GATE_MIN_CHARS}-${GATE_MAX_CHARS}`);
  }
  if (line.includes("\n") || line.includes("\r")) {
    reject("the line must stay on one line");
  }
  if (line.trim().length === 0) {
    reject("the line must not be only whitespace");
  }
  if (line !== line.trim()) {
    reject("the line must not start or end with whitespace");
  }
  const encoded = new TextEncoder().encode(line);
  const decoded = new TextDecoder("utf-8", { fatal: true }).decode(encoded);
  if (decoded !== line) {
    reject("the line is not valid UTF-8 text");
  }
  return line;
}

const line = checkLine(ENTRY_LINE);

mkdirSync(OUT_DIR, { recursive: true });
writeFileSync(OUT_PATH, line, "utf8");

// Prove the write: read the file back and compare it with the validated
// line, byte for byte in spirit. A trailing newline would count toward
// the gate's 140 characters and break the one-line shape, so refuse it.
const written = readFileSync(OUT_PATH, "utf8");
if (written !== line) {
  reject("entry.txt on disk differs from the validated line");
}
if (written.endsWith("\n")) {
  reject("entry.txt must not end with a newline");
}

console.log(`wrote ${[...line].length} characters to ${OUT_PATH}`);
