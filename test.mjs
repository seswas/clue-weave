import test from "node:test";
import assert from "node:assert/strict";
import { demo } from "./demo.ts";
import { combine, initial } from "./game.ts";
import { check } from "./check.ts";
test("unordered, repeat and miss", () => {
  const start = initial(demo),
    found = combine(demo, start, "1", "2");
  assert.deepEqual(found, [...start, "6"]);
  assert.deepEqual(found, combine(demo, start, "2", "1"));
  assert.equal(found, combine(demo, found, "1", "2"));
  assert.equal(start, combine(demo, start, "1", "3"));
});
test("fixed point and trace", () => {
  const c = { ...demo, rules: [...demo.rules].reverse() };
  const v = check(c);
  assert.ok(v.valid);
  assert.deepEqual(
    v.path.reduce((o, r) => combine(c, o, r.a, r.b), initial(c)).sort(),
    c.clues.map((x) => x.id),
  );
});
test("closed cycle", () => {
  const c = structuredClone(demo);
  c.rules[0].a = "9";
  assert.equal(check(c).reachable, false);
  assert.deepEqual(
    check(c).unreachable.map((x) => x.id),
    ["6", "9"],
  );
});
test("dangling and conflicting", () => {
  const c = structuredClone(demo);
  c.rules.push({ a: "2", b: "1", out: "7" }, { a: "1", b: "gone", out: "8" });
  assert.equal(check(c).conflicts.length, 2);
  assert.equal(check(c).broken.length, 1);
});
