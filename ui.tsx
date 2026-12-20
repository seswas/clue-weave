import React, { useState } from "react";
import {
  KeyRound,
  LockKeyhole,
  Camera,
  Map,
  NotebookPen,
  Fingerprint,
  ScanEye,
  Scale,
  ReceiptText,
  Waypoints,
  FileText,
  Check,
  ArrowLeft,
} from "lucide-react";
import { combine, initial, solve, type Case, type Clue } from "./game.ts";
export const icons = {
  KeyRound,
  LockKeyhole,
  Camera,
  Map,
  NotebookPen,
  Fingerprint,
  ScanEye,
  Scale,
  ReceiptText,
  FileText,
};
export function Mark({ x }: { x: Clue }) {
  const Icon = Object.hasOwn(icons, x.icon)
    ? icons[x.icon as keyof typeof icons]
    : FileText;
  return (
    <span className="mark">
      <Icon size={23} />
    </span>
  );
}
export const brand = (
  <strong className="brand">
    <Waypoints size={29} />
    ClueWeave
  </strong>
);
export function Player({ c, back }: { c: Case; back?: () => void }) {
  const [open, setOpen] = useState(initial(c)),
    [picked, pick] = useState<string[]>([]),
    [mode, set] = useState("play"),
    [msg, say] = useState(""),
    [answer, choose] = useState(-1);
  const final = mode === "final";
  function change(m: string) {
    set(m);
    pick([]);
    say("");
    window.scrollTo(0, 0);
  }
  function mix() {
    const next = combine(c, open, picked[0], picked[1]);
    const found = c.clues.find((x) => x.id === next[open.length]);
    setOpen(next);
    pick([]);
    say(
      found
        ? "Новая улика • " + found.title
        : "Новых улик нет. Попробуйте другую пару.",
    );
  }
  return (
    <div className="player">
      <header>
        {brand}
        <span />
        {back && (
          <button onClick={back}>
            <ArrowLeft />
            В редактор
          </button>
        )}
      </header>
      <main>
        <small>
          МАТЕРИАЛЫ ДЕЛА &nbsp; / &nbsp; ОТКРЫТО УЛИК: {open.length} ИЗ {c.clues.length}
        </small>
        <h1>{c.title}</h1>
        {mode === "won" ? (
          <>
            <h2>Дело раскрыто</h2>
            <p>{c.ending}</p>
            <button
              onClick={() => {
                setOpen(initial(c));
                choose(-1);
                change("play");
              }}
            >
              Сыграть снова
            </button>
          </>
        ) : (
          <>
            <p>{c.intro}</p>
            {final && (
              <>
                <h2>Что произошло?</h2>
                {c.theories.map((t, i) => (
                  <label key={i}>
                    <input
                      type="radio"
                      name="theory"
                      checked={answer === i}
                      onChange={() => choose(i)}
                    />
                    {t}
                  </label>
                ))}
              </>
            )}
            <h3>
              {final
                ? "Выберите улики в поддержку версии. Нужно: " + c.proof.length
                : "Выберите две улики и нажмите «Объединить»"}
            </h3>
            <div className="cards">
              {open.map((id) => {
                const x = c.clues.find((x) => x.id === id)!,
                  active = picked.includes(id);
                return (
                  <button
                    className="evidence"
                    key={id}
                    aria-pressed={active}
                    onClick={() => {
                      say("");
                      pick(
                        active
                          ? picked.filter((k) => k !== id)
                          : [...picked, id].slice(
                              -(final ? c.proof.length : 2),
                            ),
                      );
                    }}
                  >
                    <Mark x={x} />
                    <b>{x.title}</b>
                    {active && <Check />}
                    <p>{x.text}</p>
                  </button>
                );
              })}
            </div>
            <footer>
              <span role="status">{msg || "Выбрано: " + picked.length}</span>
              <button onClick={() => change(final ? "play" : "final")}>
                {final ? "К уликам" : "Раскрыть дело"}
              </button>
              <button
                className="primary"
                disabled={
                  final
                    ? answer < 0 || picked.length !== c.proof.length
                    : picked.length !== 2
                }
                onClick={() =>
                  final
                    ? solve(c, open, answer, picked)
                      ? change("won")
                      : say("Версия и улики не сходятся. Попробуйте ещё раз.")
                    : mix()
                }
              >
                {final ? "Проверить версию" : "Объединить"}
              </button>
            </footer>
          </>
        )}
      </main>
    </div>
  );
}
