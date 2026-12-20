export type Clue = {
  id: string;
  title: string;
  text: string;
  start: boolean;
  icon: string;
};
export type Rule = { a: string; b: string; out: string };
export type Case = {
  title: string;
  intro: string;
  clues: Clue[];
  rules: Rule[];
  theories: string[];
  answer: number;
  proof: string[];
  ending: string;
};
export const key = (a: string, b: string) => JSON.stringify([a, b].sort());
export const initial = (c: Case) =>
  c.clues.filter((x) => x.start).map((x) => x.id);
export function combine(c: Case, open: string[], a: string, b: string) {
  if (a === b || !open.includes(a) || !open.includes(b)) return open;
  const r = c.rules.find((r) => key(a, b) === key(r.a, r.b));
  return r && !open.includes(r.out) && c.clues.some((x) => x.id === r.out)
    ? [...open, r.out]
    : open;
}
export function solve(
  c: Case,
  open: string[],
  answer: number,
  proof: string[],
) {
  return (
    answer === c.answer &&
    proof.length === c.proof.length &&
    c.proof.every((id) => open.includes(id) && proof.includes(id))
  );
}
export function parse(raw: string): Case {
  const c = JSON.parse(raw);
  const str = (v: unknown) => typeof v === "string";
  const list = (v: any) => Array.isArray(v) && v.every(str);
  if (
    c &&
    [c.title, c.intro, c.ending].every(str) &&
    list(c.theories) &&
    c.theories.length >= 2 &&
    Number.isInteger(c.answer) &&
    c.answer >= 0 &&
    c.answer < c.theories.length &&
    list(c.proof) &&
    new Set(c.proof).size === c.proof.length &&
    Array.isArray(c.clues) &&
    c.clues.every(
      (x: Clue) =>
        x &&
        x.id &&
        [x.id, x.title, x.text, x.icon].every(str) &&
        typeof x.start === "boolean",
    ) &&
    new Set(c.clues.map((x: Clue) => x.id)).size === c.clues.length &&
    Array.isArray(c.rules) &&
    c.rules.every((r: Rule) => r && [r.a, r.b, r.out].every(str))
  )
    return c;
  throw Error("Invalid ClueWeave project");
}
