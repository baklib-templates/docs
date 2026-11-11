import assert from "node:assert/strict";
import test from "node:test";
import { clampSize, keyboardSize } from "./resize_bar_utils.mjs";

test("clampSize applies the configured minimum and maximum", () => {
  assert.equal(clampSize(100, 200, 600), 200);
  assert.equal(clampSize(400, 200, 600), 400);
  assert.equal(clampSize(700, 200, 600), 600);
});

test("keyboardSize adjusts by ten pixels and ignores unrelated keys", () => {
  assert.equal(keyboardSize(300, "ArrowLeft", 200, 600), 290);
  assert.equal(keyboardSize(300, "ArrowRight", 200, 600), 310);
  assert.equal(keyboardSize(200, "ArrowLeft", 200, 600), 200);
  assert.equal(keyboardSize(600, "ArrowRight", 200, 600), 600);
  assert.equal(keyboardSize(300, "Home", 200, 600), null);
});
