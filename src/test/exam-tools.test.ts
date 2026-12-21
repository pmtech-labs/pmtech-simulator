import { test } from "node:test";
import assert from "node:assert/strict";

import { CALC_INITIAL, calcReduce, type CalcKey } from "../lib/calculator";
import { crossedTimeWarning, sanitizeTools } from "../lib/examTools";
import { addRange, overlapsRange, removeRange, toSegments } from "../lib/highlights";

function run(keys: CalcKey[]) {
  return keys.reduce(calcReduce, CALC_INITIAL);
}

test("calculator: four operations chain left to right", () => {
  assert.equal(run(["1", "2", "+", "7", "="]).display, "19");
  assert.equal(run(["2", "+", "3", "*", "4", "="]).display, "20");
  assert.equal(run(["0", ".", "1", "+", "0", ".", "2", "="]).display, "0.3");
});

test("calculator: earned value ratios (CPI = EV / AC)", () => {
  const cpi = run(["4", "0", "0", "0", "0", "/", "4", "8", "0", "0", "0", "="]);
  assert.equal(cpi.display, "0.833333333333");
});

test("calculator: square root, percent and sign change", () => {
  assert.equal(run(["1", "4", "4", "sqrt"]).display, "12");
  assert.equal(run(["2", "0", "0", "+", "1", "0", "pct", "="]).display, "220");
  assert.equal(run(["5", "0", "pct"]).display, "0.5");
  assert.equal(run(["9", "neg"]).display, "-9");
});

test("calculator: memory keys MC, MR, M+ and M-", () => {
  const state = run(["5", "M+", "3", "M+", "2", "M-", "C", "MR"]);
  assert.equal(state.display, "6");
  assert.equal(calcReduce(state, "MC").memory, 0);
});

test("calculator: clear, backspace and division by zero", () => {
  assert.equal(run(["1", "2", "3", "back"]).display, "12");
  assert.equal(run(["1", "2", "+", "3", "C"]).display, "0");
  const failed = run(["8", "/", "0", "="]);
  assert.equal(failed.display, "Error");
  assert.equal(calcReduce(failed, "7").display, "7");
});

test("highlights: adding merges ranges and removing splits them", () => {
  assert.deepEqual(addRange([[0, 5]], [3, 9]), [[0, 9]]);
  assert.deepEqual(addRange([[10, 12]], [0, 4]), [[0, 4], [10, 12]]);
  assert.deepEqual(removeRange([[0, 10]], [3, 6]), [[0, 3], [6, 10]]);
  assert.deepEqual(removeRange([[0, 10]], [0, 10]), []);
  assert.equal(overlapsRange([[2, 5]], [5, 8]), false);
  assert.equal(overlapsRange([[2, 5]], [4, 8]), true);
});

test("highlights: segments rebuild the original text", () => {
  const segments = toSegments("El proyecto va con retraso", [[3, 11]]);
  assert.deepEqual(segments, [
    { text: "El ", marked: false },
    { text: "proyecto", marked: true },
    { text: " va con retraso", marked: false },
  ]);
  assert.equal(segments.map((s) => s.text).join(""), "El proyecto va con retraso");
});

test("time warnings fire once when crossing 30, 15 and 5 minutes", () => {
  assert.equal(crossedTimeWarning(1801, 1800), 30);
  assert.equal(crossedTimeWarning(1800, 1799), null);
  assert.equal(crossedTimeWarning(901, 899), 15);
  assert.equal(crossedTimeWarning(301, 300), 5);
  // Pestaña suspendida: si se cruzan varios, se avisa del más urgente.
  assert.equal(crossedTimeWarning(2000, 850), 15);
  // El reloj resincronizado hacia arriba o a cero no avisa.
  assert.equal(crossedTimeWarning(290, 400), null);
  assert.equal(crossedTimeWarning(10, 0), null);
});

test("saved tools survive a reload and corrupt data falls back to empty", () => {
  const saved = sanitizeTools({
    highlights: { "q:1": [[0, 4]], bad: "x" },
    struck: { q1: ["B", 3] },
    zoom: 3,
    notes: "EAC = BAC / CPI",
    strokes: [{ tool: "pen", pts: [1, 2, 3, 4] }, { tool: "spray", pts: [] }],
  });
  assert.deepEqual(saved.highlights, { "q:1": [[0, 4]] });
  assert.deepEqual(saved.struck, { q1: ["B"] });
  assert.equal(saved.zoom, 3);
  assert.equal(saved.notes, "EAC = BAC / CPI");
  assert.equal(saved.strokes.length, 1);
  assert.equal(sanitizeTools("garbage").zoom, 1);
  assert.equal(sanitizeTools({ zoom: 9 }).zoom, 1);
});
