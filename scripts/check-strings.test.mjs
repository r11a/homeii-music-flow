import { test } from "node:test";
import assert from "node:assert/strict";
import { scan } from "./check-strings.mjs";

function missing(code) {
  const found = [];
  scan(code, "sample.js", (text, line) => found.push([text, line]));
  return found;
}

test("checks exact static labels, including optional calls, templates and branches", () => {
  assert.deepEqual(missing([
    'card._m("Now Playing"); // card._m("ignored")',
    'card?._m?.(state ? "Now Playing" : "New test label…");',
    'translateText(lang, `Unknown test title`);',
    'homeiiTranslateText(lang, "Another test label");',
    'card._m(`Dynamic ${name}`);',
  ].join("\n")), [["New test label…", 2], ["Unknown test title", 3], ["Another test label", 4]]);
});

test("follows scoped translation helpers at the correct argument position", () => {
  assert.deepEqual(missing([
    'const item = (icon, en, he) => card._esc(card._m(en, he));',
    'item("icon", "New test item", "value");',
    '{ const item = () => {}; item("icon", "Unrelated"); }',
  ].join("\n")), [["New test item", 2]]);
});

test("checks bilingual media tables, view helpers and local player messages", () => {
  const found = [];
  scan([
    'const labels = { group: ["Group test", "קבוצה"], icons: ["glyph","other"] };',
    'view.t("Page test", "עמוד");',
    'this._localText("Player test", "נגן");',
  ].join("\n"), "src/core/media/example.js", text => found.push(text));
  assert.deepEqual(found, ["Group test", "Page test", "Player test"]);
});

test("does not silently skip invalid source", () => {
  assert.throws(() => missing("card._m("), /sample.js/);
});
