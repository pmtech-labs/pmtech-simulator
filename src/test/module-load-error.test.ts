import { test } from "node:test";
import assert from "node:assert/strict";
import { isModuleLoadError } from "../lib/module-load-error";

test("recognises the reported failed review import", () => {
  assert.equal(isModuleLoadError(new TypeError("Failed to fetch dynamically imported module: https://example.com/assets/admin.review-k9zYwpyx.js")), true);
});

test("recognises other browsers' failed imports", () => {
  for (const message of ["error loading dynamically imported module", "Importing a module script failed.", "Loading chunk 12 failed."]) {
    assert.equal(isModuleLoadError(new Error(message)), true);
  }
});

test("does not reload for unrelated errors", () => {
  for (const error of [new Error("Failed to fetch"), new Error("Unauthorized"), null, undefined, {}]) {
    assert.equal(isModuleLoadError(error), false);
  }
});