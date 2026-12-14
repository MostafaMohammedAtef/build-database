const fs = require("fs");

const KEYWORDS = new Set(
  (
    "SELECT FROM WHERE INSERT INTO VALUES CREATE TABLE UPDATE SET DELETE " +
    "AND OR NOT IS NULL INTEGER TEXT BEGIN COMMIT ROLLBACK ORDER BY LIMIT OFFSET " +
    "COUNT SUM AVG MIN MAX ASC DESC INDEX ON"
  ).split(" "),
);

// The token kinds, spelled exactly as they are printed.
const KEYWORD = "KEYWORD",
  IDENTIFIER = "IDENTIFIER",
  NUMBER = "NUMBER";
const STRING = "STRING",
  OPERATOR = "OPERATOR",
  SYMBOL = "SYMBOL";

function isAlpha(c) {
  return (c >= "a" && c <= "z") || (c >= "A" && c <= "Z") || c === "_";
}

function isDigit(c) {
  return c >= "0" && c <= "9";
}

// Split one line of SQL into tokens.
// Returns {toks, err}: toks is a list of [kind, text]; err is null on success, or the message
// that follows "ERR " when the line cannot be tokenized.
function tokenize(line) {
  const toks = [];
  let i = 0;
  const n = line.length;
  while (i < n) {
    const c = line[i];
    if (c === " " || c === "\t" || c === "\r") {
      i++;
    } else if ("(),;".indexOf(c) >= 0) {
      toks.push([SYMBOL, c]);
      i++;
    } else {
      // TODO: comments (-- to end of line), 'strings' and "quoted identifiers" with a doubled
      // quote as an escape, numbers (and the malformed ones), words (keyword or identifier),
      // and operators (two-character ones first). Anything else is an error.
      return { toks: null, err: "unexpected character: " + c };
    }
  }
  return { toks: toks, err: null };
}

function main() {
  const lines = fs.readFileSync(0, "utf8").split("\n");
  const out = [];
  for (const raw of lines) {
    const line = raw.trim();
    if (line === "") continue;
    const r = tokenize(line);
    if (r.err !== null) {
      out.push("ERR " + r.err);
      continue;
    }
    for (const t of r.toks) out.push(t[0] + " " + t[1]);
    out.push("END");
  }
  if (out.length) process.stdout.write(out.join("\n") + "\n");
}

main();
