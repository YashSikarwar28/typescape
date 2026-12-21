import { Test } from "./src/score.mjs";
import assert from "node:assert/strict";
import test from "node:test";
for (const duration of [15, 30, 60, 120])
  test(duration + " seconds", () => {
    const t = new Test(duration, "a".repeat(2000));
    t.key("Backspace", 0);
    assert.equal(t.start, null);
    for (let i = 0; i < duration * 6; i++) t.key("a", 100 + (i * 1000) / 6);
    t.key("a", 100 + duration * 1000);
    assert.equal(t.result().wpm, 72);
    assert.equal(t.points.length, duration);
    assert.ok(t.points.every((p) => p.wpm === 72));
  });
test("corrections and idle seconds", () => {
  const t = new Test(30, "a".repeat(200));
  for (let i = 0; i < 8; i++) {
    t.key("b", 0);
    t.key("Backspace", 1);
  }
  for (let i = 0; i < 180; i++) t.key("a", 100 + i * 100);
  t.tick(30000);
  let r = t.result();
  assert.deepEqual(
    [r.wpm, r.raw, r.accuracy, r.points[0].errors, r.points.at(-1).wpm],
    [72, 75, 96, 8, 72],
  );
  t.key("Backspace", 31000);
  assert.equal(t.correct, 180);
});

test("a corrected typo still counts against accuracy", () => {
  const run = new Test(15, "sky");
  for (const key of ["s", "x", "Backspace", "k", "y"]) run.key(key, 10);
  run.tick(15010);
  const { correct, total, accuracy, errors } = run.result();
  assert.deepEqual(
    { correct, total, accuracy, errors },
    { correct: 3, total: 4, accuracy: 75, errors: 1 },
  );
});

test("backspacing a correct letter reduces net speed only", () => {
  const run = new Test(15, "me");
  run.key("m", 0);
  run.key("e", 500);
  run.key("Backspace", 800);
  assert.equal(run.result().correct, 1);
  assert.equal(run.result().total, 2);
  assert.equal(run.result().accuracy, 100);
});

test("late timer callbacks preserve the second in which a mistake happened", () => {
  const run = new Test(15, "evening");
  run.key("e", 0);
  run.key("b", 1000);
  run.key("e", 15000);
  assert.deepEqual(
    run.points.slice(0, 3).map((p) => p.errors),
    [0, 1, 0],
  );
  assert.equal(run.total, 2);
  assert.equal(run.points.length, 15);
});
