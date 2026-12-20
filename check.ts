import { key, initial, type Case, type Rule } from "./game.ts";
export function check(c: Case) {
  const ids = c.clues.map((x) => x.id);
  const missing = c.proof.filter((id) => !ids.includes(id));
  const broken = c.rules.filter(
    (r) => r.a === r.b || [r.a, r.b, r.out].some((id) => !ids.includes(id)),
  );
  const conflicts = c.rules.filter((r) =>
    c.rules.some(
      (s) => s !== r && key(r.a, r.b) === key(s.a, s.b) && r.out !== s.out,
    ),
  );
  const open = new Set(initial(c)),
    steps: Rule[] = [];
  let n;
  do {
    n = open.size;
    for (const r of c.rules)
      if (
        !broken.includes(r) &&
        !conflicts.includes(r) &&
        open.has(r.a) &&
        open.has(r.b) &&
        !open.has(r.out)
      ) {
        open.add(r.out);
        steps.push(r);
      }
  } while (open.size > n);
  const unreachable = c.clues.filter((x) => !open.has(x.id));
  const reachable = c.proof.length > 0 && c.proof.every((id) => open.has(id));
  const needed = new Set(c.proof);
  const path = steps
    .reverse()
    .filter((r) => {
      if (!needed.has(r.out)) return false;
      needed.add(r.a);
      needed.add(r.b);
      return true;
    })
    .reverse();
  const complete =
    [c.title, c.ending, ...c.theories, ...c.clues.map((x) => x.title)].every(
      (s) => s.trim(),
    ) && new Set(c.theories.map((s) => s.trim())).size === c.theories.length;
  return {
    missing,
    broken,
    conflicts,
    unreachable,
    reachable,
    path,
    complete,
    valid: reachable && complete && !broken.length && !conflicts.length,
  };
}
