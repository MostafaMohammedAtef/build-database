const fs = require("fs");

const KEYWORDS = new Set(
  (
    "SELECT FROM WHERE INSERT INTO VALUES CREATE TABLE UPDATE SET DELETE " +
    "AND OR NOT IS NULL INTEGER TEXT BEGIN COMMIT ROLLBACK ORDER BY LIMIT OFFSET " +
    "COUNT SUM AVG MIN MAX ASC DESC INDEX ON"
  ).split(" "),
);

const OPERATORS = new Set([
  "=",
  "!=",
  "<>",
  "<",
  ">",
  "<=",
  ">=",
  "+",
  "-",
  "*",
  "/",
]);

// The token kinds, spelled exactly as they are printed.
const KEYWORD = "KEYWORD",
  IDENTIFIER = "IDENTIFIER",
  NUMBER = "NUMBER";
const STRING = "STRING",
  OPERATOR = "OPERATOR",
  SYMBOL = "SYMBOL";

function isAlpha(c)
{
  return (c >= "a" && c <= "z") || (c >= "A" && c <= "Z") || c === "_";
}

function isDigit(c)
{
  return c >= "0" && c <= "9";
}

// Split one line of SQL into tokens.
// Returns {toks, err}: toks is a list of [kind, text]; err is null on success, or the message
// that follows "ERR " when the line cannot be tokenized.
function tokenize(line)
{
  const toks = [];
  let i = 0;
  const n = line.length;
  while (i < n)
  {
    const c = line[i];
    if (c === " " || c === "\t" || c === "\r")
    {
      i++;
    }
    else if ("(),;".indexOf(c) >= 0)
    {
      toks.push([SYMBOL, c]);
      i++;
    }
    else
    {
      if (c === "-" && line[i + 1] === "-")
      {
        break;
      }
      else if (OPERATORS.has(c))
      {
        const pair = line.slice(i, i + 2);

        if (["!=", "<>", "<=", ">="].includes(pair))
        {
          toks.push([OPERATOR, pair]);
          i += 2;
        }
        else
        {
          toks.push([OPERATOR, c]);
          i++;
        }
      }
      else if (isAlpha(c))
      {
        const start = i;

        while (i < n && (isAlpha(line[i]) || isDigit(line[i])))
        {
          i++;
        }

        const word = line.slice(start, i);
        const upper = word.toUpperCase();

        if (KEYWORDS.has(upper))
        {
          toks.push([KEYWORD, upper]);
        }
        else
        {
          toks.push([IDENTIFIER, word]);
        }
      }

      else if (c === "'" || c === '"')
      {
        const quote = c;
        i++;
        let word = "";
        let closed = false;

        while (i < n)
        {
          if (line[i] === quote)
          {
            if (line[i + 1] === quote)
            {
              word += quote;
              i += 2;
            }
            else
            {
              i++;
              closed = true;
              break;
            }
          }
          else
          {
            word += line[i];
            i++;
          }
        }

        if (!closed)
        {
          return {
            toks: null,
            err: quote === "'" ? "unterminated string" : "unterminated identifier"
          };
        }

        const kind = quote === "'" ? STRING : IDENTIFIER;
        toks.push([kind, word]);
      }
      else if (isDigit(c))
      {
        const start = i;
        while (i < n && isDigit(line[i]))
        {
          i++;
        }

        if (i < n && isAlpha(line[i]))
        {
          let end = i;
          while (end < n && (isAlpha(line[end]) || isDigit(line[end])))
          {
            end++;
          }
          return {
            toks: null,
            err: "malformed number: " + line.slice(start, end)
          };
        }

        toks.push([NUMBER, line.slice(start, i)]);
      }
      else
      {
        return {
          toks: null,
          err: "unexpected character: " + c
        };
      }
    }
  }
  return {
    toks: toks,
    err: null
  };
}

function main()
{
  const lines = fs.readFileSync(0, "utf8").split("\n");
  const out = [];
  for (const raw of lines)
  {
    const line = raw.trim();
    if (line === "") continue;
    const r = tokenize(line);
    if (r.err !== null)
    {
      out.push("ERR " + r.err);
      continue;
    }
    for (const t of r.toks) out.push(t[0] + " " + t[1]);
    out.push("END");
  }
  if (out.length) process.stdout.write(out.join("\n") + "\n");
}

main();
