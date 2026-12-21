import { test } from "node:test";
import assert from "node:assert/strict";
import { canAccessSection, canPublish, isStaffRole, maxBatchSize } from "../lib/schoolAccess";

test("only school admins and reviewers can enter the school panel", () => {
  assert.equal(isStaffRole("school_admin"), true);
  assert.equal(isStaffRole("school_reviewer"), true);
  assert.equal(isStaffRole("student"), false);
  assert.equal(isStaffRole(null), false);
});

test("reviewers only see Revisión, admins see every section", () => {
  for (const s of ["resumen", "generar", "revision", "alumnos", "importar", "marca"] as const) {
    assert.equal(canAccessSection("school_admin", s), true);
    assert.equal(canAccessSection("school_reviewer", s), s === "revision");
    assert.equal(canAccessSection("student", s), false);
  }
});

test("a batch is capped at 25 and at the remaining monthly quota", () => {
  assert.equal(maxBatchSize(100), 25);
  assert.equal(maxBatchSize(7), 7);
  assert.equal(maxBatchSize(0), 0);
  assert.equal(maxBatchSize(-3), 0);
});

test("Publicar is disabled for failed or pending audits", () => {
  assert.equal(canPublish("failed"), false);
  assert.equal(canPublish("pending"), false);
  assert.equal(canPublish("passed"), true);
  assert.equal(canPublish("flagged"), true);
});
