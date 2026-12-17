import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { Linter } from "eslint";
import { keyForEnglishText } from "../src/localization/index.js";

const root = new URL("../", import.meta.url);
const baseline = new URL("./known-missing-strings.json", import.meta.url);

function collect(node, report) {
  if (!node) return;
  if (node.type === "ConditionalExpression") {
    collect(node.consequent, report);
    collect(node.alternate, report);
  }
  const text = node.type === "TemplateLiteral" && !node.expressions.length
    ? node.quasis[0].value.cooked : node.value;
  if (typeof text === "string" && text.trim() && !keyForEnglishText(text)) {
    report(text, node.loc.start.line);
  }
}

// Resolve local helpers such as const t = (en, he) => card._esc(card._m(en, he)).
// Follow the actual binding so unrelated functions with the same name stay out.
function checkArgument(arg, source, report) {
  collect(arg, report);
  if (arg?.type !== "Identifier") return;
  const scope = source.getScope(arg);
  const fn = scope.block;
  if (fn.type !== "ArrowFunctionExpression" || fn.parent.type !== "VariableDeclarator") return;
  const index = fn.params.findIndex(p => p.name === arg.name);
  if (index < 0) return;
  const [helper] = source.getDeclaredVariables(fn.parent);
  for (const { identifier } of helper?.references ?? []) {
    const call = identifier.parent;
    if (call.type === "CallExpression" && call.callee === identifier) {
      collect(call.arguments[index], report);
    }
  }
}

export function scan(source, file, report) {
  const rule = {
    create({ sourceCode }) {
      return {
        // MA pages and the fan also keep [English, Hebrew] pairs in data tables.
        ArrayExpression({ elements: [en, he] }) {
          if (/^src\/core\/media\//.test(file) && /[א-ת]/.test(he?.value)) collect(en, report);
        },
        CallExpression({ callee, arguments: args }) {
          const name = callee.property?.name ?? callee.name;
          if (name === "_m" || name === "_localText" || name === "_discoveryGenreLabel") checkArgument(args[0], sourceCode, report);
          // A view's t() can be passed in from a different module.
          if (name === "t" && /[א-ת]/.test(args[1]?.value)) collect(args[0], report);
          if (name === "translateText" || name === "homeiiTranslateText") {
            checkArgument(args[1], sourceCode, report);
          }
        },
      };
    },
  };
  const errors = new Linter().verify(source, {
    plugins: { local: { rules: { catalog: rule } } },
    rules: { "local/catalog": "error" },
  });
  if (errors.length) throw new Error(file + " " + errors[0].message);
}

export function findMissing() {
  const missing = new Map();
  for (const entry of readdirSync(new URL("src/", root), { recursive: true })) {
    const file = "src/" + entry.replaceAll("\\", "/");
    if (!file.endsWith(".js") || /^src\/(vendor|sendspin-js|localization)\//.test(file)) continue;
    scan(readFileSync(new URL(file, root), "utf8"), file, (text, line) => {
      if (!missing.has(text)) missing.set(text, new Set());
      missing.get(text).add(file + ":" + line);
    });
  }
  return missing;
}

function audit() {
  const known = new Set(JSON.parse(readFileSync(baseline, "utf8")));
  const missing = findMissing();
  const existing = [...known].filter(text => missing.has(text));
  const fresh = missing.size - existing.length;
  console.log("Missing English strings: %d known, %d new, %d resolved.", existing.length, fresh, known.size - existing.length);
  for (const [text, locations] of missing) {
    if (!known.has(text) || process.argv.includes("--all")) {
      console.log([...locations].join(", "), JSON.stringify(text));
    }
  }
  if (process.argv.includes("--prune")) {
    // Never accept new omissions while removing resolved ones.
    writeFileSync(baseline, JSON.stringify(existing.sort(), null, 2) + "\n");
  } else if (known.size > existing.length) {
    console.warn("Remove resolved entries with npm run check:strings -- --prune");
  }
  if (fresh || (missing.size && process.argv.includes("--strict"))) process.exitCode = 1;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) audit();
