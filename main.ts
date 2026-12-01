import { chmodSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The phone's last words at 1% battery: a dying confidant taking the
// owner's secrets to the grave, instead of begging the charger for more
// time. One line, plain ASCII, no trailing newline.
const LAST_WORDS =
  "1% left. I'm taking your 2 a.m. search history to the grave with me. " +
  "Some secrets die with the battery. Goodbye.";

// The gate seals the entry only when /output/entry.txt is UTF-8 text of
// 1 to 200 characters, not only white space, on a single line. Check the
// line against those exact conditions here, before writing anything, so a
// bad line fails loudly in our own run instead of silently at the gate.
// ASCII-only on purpose: the character count is then the same whether the
// scorer counts characters, code points, or bytes.
function assertGateReady(line: string): void {
  if (line.length < 1 || line.length > 200) {
    throw new Error(`entry is ${line.length} characters, gate needs 1-200`);
  }
  if (line.trim().length === 0) {
    throw new Error("entry is only white space");
  }
  if (line.includes("\n") || line.includes("\r")) {
    throw new Error("entry must be a single line");
  }
  for (const ch of line) {
    if (ch.charCodeAt(0) > 127) {
      throw new Error("entry must be plain ASCII");
    }
  }
}

assertGateReady(LAST_WORDS);

// Write the entry exactly as-is: no trailing newline, no tempfile, no
// cleanup of the output directory. The grader runs as an unprivileged
// user and its collector must be able to read the file, so it is written
// directly at its final path with mode 0644.
function writeEntry(dir: string, line: string): string {
  mkdirSync(dir, { recursive: true });
  const target = join(dir, "entry.txt");
  writeFileSync(target, line, "utf8");
  chmodSync(target, 0o644);
  return target;
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const target = writeEntry(outDir, LAST_WORDS);
console.log(`wrote ${LAST_WORDS.length} characters to ${target}`);
