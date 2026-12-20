import { test } from "node:test";
import assert from "node:assert/strict";
import { validateEditedContent, type QuestionContent } from "../lib/questionContent";
import { chunkItems, mapApproach, parseImportMatrix } from "../lib/schoolImport";
import { diffSide, diffWords } from "../lib/wordDiff";

const HEADER = ["Enunciado", "ESCENARIO", "Opción A", "opcion_b", "Opcion C", "OPCIÓN_D", "opcion_e", "opcion_f", "Correcta", "Explicación", "Enfoque", "Dificultad"];

test("headers tolerate case and accents, and row is the Excel row number", () => {
  const { rows, missingColumns } = parseImportMatrix([
    HEADER,
    ["¿Qué hace primero?", "", "a", "b", "c", "d", "", "", "b, d", "", "Híbrido", "4"],
    ["", "", "", "", "", "", "", "", "", "", "", ""],
    ["Otra", "Caso", "a", "b", "c", "d", "e", "", "C", "porque sí", "agil", "9"],
  ]);
  assert.deepEqual(missingColumns, []);
  assert.equal(rows.length, 2); // la fila vacía se ignora
  assert.deepEqual(rows[0]?.item, {
    row: 2,
    stem: "¿Qué hace primero?",
    options: ["a", "b", "c", "d"],
    correct: "B,D",
    approach: "hybrid",
    difficulty: 4,
  });
  assert.equal(rows[1]?.row, 4);
  assert.equal(rows[1]?.item?.approach, "agile");
  assert.equal(rows[1]?.item?.scenario, "Caso");
  assert.equal(rows[1]?.item?.difficulty, undefined); // fuera de 1-5
});

test("approach maps predictivo/ágil/agil/híbrido/hibrido", () => {
  assert.equal(mapApproach("Predictivo"), "predictive");
  assert.equal(mapApproach("ágil"), "agile");
  assert.equal(mapApproach("agil"), "agile");
  assert.equal(mapApproach("híbrido"), "hybrid");
  assert.equal(mapApproach("hibrido"), "hybrid");
  assert.equal(mapApproach("otro"), undefined);
});

test("a row needs a stem, at least 4 options and a correct answer", () => {
  const { rows } = parseImportMatrix([
    HEADER,
    ["", "", "a", "b", "c", "d", "", "", "A", "", "", ""],
    ["Sin opciones suficientes", "", "a", "b", "c", "", "", "", "A", "", "", ""],
    ["Sin correcta", "", "a", "b", "c", "d", "", "", "", "", "", ""],
    ["Correcta fuera de rango", "", "a", "b", "c", "d", "", "", "E", "", "", ""],
  ]);
  assert.deepEqual(rows.map((r) => r.item), [null, null, null, null]);
  assert.match(rows[0]?.problems.join() ?? "", /enunciado/);
  assert.match(rows[1]?.problems.join() ?? "", /al menos 4 opciones/);
  assert.match(rows[2]?.problems.join() ?? "", /respuesta correcta/);
  assert.match(rows[3]?.problems.join() ?? "", /no corresponde/);
});

test("missing required columns are reported", () => {
  const { missingColumns } = parseImportMatrix([["enunciado", "opcion_a"], ["x", "y"]]);
  assert.deepEqual(missingColumns, ["opcion_b", "opcion_c", "opcion_d", "correcta"]);
});

test("items are sent in batches of at most 25", () => {
  const batches = chunkItems(Array.from({ length: 60 }, (_, i) => i));
  assert.deepEqual(batches.map((b) => b.length), [25, 25, 10]);
});

test("an edit keeps option ids and the number of correct answers", () => {
  const base: QuestionContent = {
    stem: "S",
    options: [{ id: "A", text: "a" }, { id: "B", text: "b" }, { id: "C", text: "c" }, { id: "D", text: "d" }],
    correct_answer: ["B", "D"],
    explanation: "e",
  };
  assert.equal(validateEditedContent(base, { ...base, stem: "Nuevo", correct_answer: ["A", "C"] }), null);
  assert.match(validateEditedContent(base, { ...base, correct_answer: ["B"] }) ?? "", /exactamente 2/);
  const renamed = { ...base, options: base.options.map((o) => (o.id === "A" ? { ...o, id: "Z" } : o)) };
  assert.match(validateEditedContent(base, renamed) ?? "", /identificadores/);
});

test("word diff marks only the words that change", () => {
  const segments = diffWords("El director debe actuar", "El director debe analizar primero");
  assert.deepEqual(segments.filter((s) => s.kind === "removed").map((s) => s.text.trim()), ["actuar"]);
  assert.deepEqual(segments.filter((s) => s.kind === "added").map((s) => s.text.trim()), ["analizar primero"]);
  assert.equal(diffSide(segments, "before").map((s) => s.text).join(""), "El director debe actuar");
  assert.equal(diffSide(segments, "after").map((s) => s.text).join(""), "El director debe analizar primero");
});
