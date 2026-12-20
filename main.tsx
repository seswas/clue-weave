import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Play,
  Download,
  Plus,
  Minus,
  CloudCheck,
  Workflow,
  Flag,
  ShieldCheck,
  FileJson,
  BookOpen,
  Link2,
  X,
  Maximize,
} from "lucide-react";
import { Board, colors } from "./board";
import { brand, Player, icons } from "./ui";
import { parse, type Case } from "./game";
import { demo } from "./demo";
import { check } from "./check";
import { html, save } from "./export";
import "./style.css";
import { demo as originalDemo } from "./legacyDemo";
const iconLabels: Record<keyof typeof icons, string> = {
 KeyRound:"Ключ",LockKeyhole:"Замок",Camera:"Фотоаппарат",Map:"Карта",NotebookPen:"Блокнот",
 Fingerprint:"Отпечаток",ScanEye:"Глаз",Scale:"Весы",ReceiptText:"Квитанция",FileText:"Документ"
};
const key = "clueweave.v1";
function load() {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return demo;
    const draft = parse(raw);
    if (draft.title !== originalDemo.title && draft.intro !== originalDemo.intro)
      return draft;
    for (const field of ["title", "intro", "ending"] as const) {
      if (draft[field] === originalDemo[field]) draft[field] = demo[field];
    }
    draft.theories = draft.theories.map((text) => {
      const index = originalDemo.theories.indexOf(text);
      return index < 0 ? text : demo.theories[index];
    });
    for (const clue of draft.clues) {
      const index = originalDemo.clues.findIndex((old) => old.id === clue.id);
      if (index < 0) {
        if (clue.title === "New clue" && !clue.text) clue.title = "Новая улика";
        continue;
      }
      for (const field of ["title", "text"] as const) {
        if (clue[field] === originalDemo.clues[index][field])
          clue[field] = demo.clues[index][field];
      }
    }
    return draft;
  } catch {
    return demo;
  }
}
function App() {
  const [c, set] = useState(load),
    [s, select] = useState("case"),
    [game, play] = useState<Case>(),
    [saved, status] = useState(true);
  const fit = () =>
    window.innerWidth <= 800
      ? 90
      : Math.max(
          65,
          Math.min(
            115,
            Math.floor((window.innerWidth - 350) / 9.4),
            Math.floor((window.innerHeight - 332) / 5.94),
          ),
        );
  const [zoom, size] = useState(fit);
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(c));
      status(true);
    } catch {
      status(false);
    }
  }, [c]);
  useEffect(() => {
    const panel = document.querySelector("aside");
    if (panel) panel.scrollTop = 0;
    if (window.innerWidth <= 800 && s !== "case")
      panel?.scrollIntoView({ block: "start" });
  }, [s]);
  if (game) return <Player c={game} back={() => play(undefined)} />;
  const v = check(c),
    i = Number(s.slice(1)),
    x = s[0] === "c" ? c.clues[i] : undefined,
    r = s[0] === "r" ? c.rules[i] : undefined;
  const update = (fn: (d: Case) => void) => {
    const d = structuredClone(c);
    fn(d);
    set(d);
  };
  const name = (id: string) =>
    c.clues.find((x) => x.id === id)?.title ?? "Нет улики " + id;
  const field = (
    label: string,
    value: string,
    fn: (d: Case, t: string) => void,
    rows = 0,
  ) => {
    const props = {
      value,
      onChange: (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
      ) => update((d) => fn(d, e.target.value)),
    };
    return (
      <label>
        {label}
        {rows ? <textarea rows={rows} {...props} /> : <input {...props} />}
      </label>
    );
  };
  function replace(d: Case) {
    if (
      confirm("Заменить текущий черновик? Чтобы сохранить копию, сначала скачайте JSON.")
    ) {
      set(d);
      select("case");
    }
  }
  function validate(fn: () => void) {
    if (v.valid) fn();
    else select("check");
  }
  function addRule() {
    update((d) =>
      d.rules.push({
        a: c.clues[0]?.id || "",
        b: c.clues[1]?.id || "",
        out: c.clues[2]?.id || "",
      }),
    );
    select("r" + c.rules.length);
  }
  const title = x
    ? "Настройка улики"
    : r
      ? "Настройка правила"
      : (
          {
            case: "Описание дела",
            rules: "Правила сочетания улик",
            end: "Развязка",
            check: "Проверка дела",
            files: "Файлы проекта",
          } as Record<string, string>
        )[s];
  return (
    <>
      <header>
        {brand}
        <span className="saved">
          <CloudCheck />
          {saved ? "Сохранено в браузере" : "Не удалось сохранить"}
        </span>
        <button onClick={() => select("files")}>
          <FileJson />
          Проект
        </button>
        <button onClick={() => play(demo)}>
          <Play />
          Играть в демо
        </button>
        <button
          className="primary"
          onClick={() => validate(() => save("clueweave.html", html(c)))}
        >
          <Download />
          Скачать игру в HTML
        </button>
      </header>
      <div className="workspace">
        <section>
          <div className="top">
            <div>
              <small>РЕДАКТОР ДЕЛА</small>
              <h1>{c.title || "Дело без названия"}</h1>
            </div>
            <button
              className={v.valid ? "ok" : "bad"}
              onClick={() => select("check")}
            >
              <ShieldCheck />
              {v.valid ? "Дело решаемо" : "Есть ошибки"}
            </button>
          </div>
          <nav>
            {(
              [
                ["case", "Дело", BookOpen],
                ["rules", "Правила", Workflow],
                ["end", "Развязка", Flag],
                ["check", "Проверка", ShieldCheck],
              ] as const
            ).map(([id, t, I]) => (
              <button
                key={id}
                className={s === id ? "chosen" : ""}
                onClick={() => select(id)}
              >
                <I />
                {t}
              </button>
            ))}
          </nav>
          <div className="canvas">
            <article>
              <b>Доска улик</b>
              <span>
                Улик: {c.clues.length} &nbsp;·&nbsp; Правил: {c.rules.length}
              </span>
              <button onClick={addRule}>
                <Link2 />
                Добавить правило
              </button>
              <button
                className="primary"
                onClick={() => {
                  update((d) =>
                    d.clues.push({
                      id: crypto.randomUUID(),
                      title: "Новая улика",
                      text: "",
                      start: true,
                      icon: "FileText",
                    }),
                  );
                  select("c" + c.clues.length);
                }}
              >
                <Plus />
                Добавить улику
              </button>
            </article>
            <Board c={c} current={s} select={select} zoom={zoom} />
            <div className="tools">
              <button
                aria-label="Уменьшить масштаб"
                onClick={() => size(Math.max(30, zoom - 10))}
              >
                <Minus />
              </button>
              {zoom}%
              <button
                aria-label="Увеличить масштаб"
                onClick={() => size(Math.min(180, zoom + 10))}
              >
                <Plus />
              </button>
              <button aria-label="Сбросить масштаб" onClick={() => size(fit())}>
                <Maximize />
              </button>
            </div>
          </div>
        </section>
        <aside>
          <h2>{title}</h2>
          {s === "case" && (
            <>
              {field("Название дела", c.title, (d, t) => (d.title = t))}
              {field("Вступление для игрока", c.intro, (d, t) => (d.intro = t), 7)}
              <button className="wide" onClick={() => validate(() => play(c))}>
                <Play />
                Пройти своё дело
              </button>
              <hr />
              <h3>
                Начальные улики &nbsp; · &nbsp;{" "}
                {c.clues.filter((x) => x.start).length}
              </h3>
              {c.clues.map(
                (x, j) =>
                  x.start && (
                    <button
                      className="row"
                      key={j}
                      onClick={() => select("c" + j)}
                    >
                      <small>{String(j + 1).padStart(2, "0")}</small>
                      {x.title}
                    </button>
                  ),
              )}
            </>
          )}
          {s === "files" && (
            <>
              <button
                className="wide"
                onClick={() => save("case.json", JSON.stringify(c, null, 2))}
              >
                Скачать JSON
              </button>
              <label>
                Загрузить JSON
                <input
                  type="file" lang="ru"
                  accept=".json"
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    e.target.value = "";
                    if (f)
                      try {
                        replace(parse(await f.text()));
                      } catch {
                        alert("Не удалось прочитать проект. Черновик остался без изменений.");
                      }
                  }}
                />
              </label>
              <button
                className="wide"
                onClick={() =>
                  replace({
                    ...demo,
                    title: "Дело без названия",
                    intro: "",
                    clues: [],
                    rules: [],
                    proof: [],
                    theories: ["", ""],
                    answer: 0,
                    ending: "",
                  })
                }
              >
                Новое дело
              </button>
              <button className="wide" onClick={() => replace(demo)}>
                Восстановить демо
              </button>
            </>
          )}
          {x && (
            <>
              {field("Название улики", x.title, (d, t) => (d.clues[i].title = t))}
              {field("Описание", x.text, (d, t) => (d.clues[i].text = t), 6)}
              <label>
                Значок
                <select
                  value={x.icon}
                  onChange={(e) =>
                    update((d) => (d.clues[i].icon = e.target.value))
                  }
                >
                  {Object.keys(icons).map((k) => (
                    <option key={k} value={k}>{iconLabels[k as keyof typeof icons]}</option>
                  ))}
                </select>
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={x.start}
                  onChange={() => update((d) => (d.clues[i].start = !x.start))}
                />
                Доступна с начала игры
              </label>
              <button
                className="bad"
                onClick={() => {
                  if (
                    confirm(
                      "Удалить улику? Если она нужна в правилах или развязке, их придётся исправить.",
                    )
                  ) {
                    update((d) => d.clues.splice(i, 1));
                    select("check");
                  }
                }}
              >
                Удалить улику
              </button>
            </>
          )}
          {s === "rules" && (
            <button onClick={addRule}>
              <Plus />
              Добавить правило
            </button>
          )}
          {(s === "rules" || x) &&
            c.rules.map(
              (a, j) =>
                (!x || [a.a, a.b, a.out].includes(x.id)) && (
                  <button
                    className="row"
                    key={j}
                    onClick={() => select("r" + j)}
                  >
                    <Link2 style={{ color: colors[j % 5] }} />
                    {name(a.a)} + {name(a.b)} → {name(a.out)}
                  </button>
                ),
            )}
          {r && (
            <>
              {(["a", "b", "out"] as const).map((k, j) => (
                <label key={k}>
                  {["Первая улика", "Вторая улика", "Результат"][j]}
                  <select
                    value={r[k]}
                    onChange={(e) =>
                      update((d) => (d.rules[i][k] = e.target.value))
                    }
                  >
                    {!c.clues.some((x) => x.id === r[k]) && (
                      <option value={r[k]}>Улика не найдена</option>
                    )}
                    {c.clues.map((x) => (
                      <option key={x.id} value={x.id}>
                        {x.title}
                      </option>
                    ))}
                  </select>
                </label>
              ))}
              <button
                className="bad"
                onClick={() => {
                  update((d) => d.rules.splice(i, 1));
                  select("rules");
                }}
              >
                Удалить правило
              </button>
            </>
          )}
          {s === "end" && (
            <>
              <h3>Отметьте верную версию</h3>
              {c.theories.map((t, j) => (
                <div className="theory" key={j}>
                  <input
                    aria-label={"Верная версия " + (j + 1)}
                    type="radio"
                    checked={c.answer === j}
                    onChange={() => update((d) => (d.answer = j))}
                  />
                  {field(
                    "Версия " + (j + 1),
                    t,
                    (d, t) => (d.theories[j] = t),
                    2,
                  )}
                  {c.theories.length > 2 && (
                    <button
                      aria-label="Удалить версию"
                      onClick={() =>
                        update((d) => {
                          d.theories.splice(j, 1);
                          if (d.answer >= j)
                            d.answer = Math.max(0, d.answer - 1);
                        })
                      }
                    >
                      <X />
                    </button>
                  )}
                </div>
              ))}
              <button onClick={() => update((d) => d.theories.push(""))}>
                Добавить версию
              </button>
              <h3>Улики для подтверждения версии</h3>
              {[...c.clues.map((x) => x.id), ...v.missing].map((id) => (
                <label key={id}>
                  <input
                    type="checkbox"
                    checked={c.proof.includes(id)}
                    onChange={() =>
                      update(
                        (d) =>
                          (d.proof = c.proof.includes(id)
                            ? c.proof.filter((k) => k !== id)
                            : [...c.proof, id]),
                      )
                    }
                  />
                  {name(id)}
                </label>
              ))}
              {field(
                "Финальный текст",
                c.ending,
                (d, t) => (d.ending = t),
                6,
              )}
            </>
          )}
          {s === "check" && (
            <>
              <h3 className={v.reachable ? "ok" : "bad"}>
                {v.reachable
                  ? "Развязка достижима"
                  : "Развязка недостижима"}
              </h3>
              {!v.complete && (
                <p className="bad">
                  Укажите названия дела и улик, разные версии событий и финальный текст.
                </p>
              )}
              {!c.proof.length && (
                <p className="bad">Отметьте нужные улики в разделе «Развязка».</p>
              )}
              {v.missing.map((id) => (
                <button
                  key={id}
                  className="row bad"
                  onClick={() => select("end")}
                >
                  Развязка ссылается на удалённую улику • {id}
                </button>
              ))}
              {c.rules.map(
                (a, j) =>
                  (v.broken.includes(a) || v.conflicts.includes(a)) && (
                    <button
                      className="row bad"
                      key={j}
                      onClick={() => select("r" + j)}
                    >
                      Правило {j + 1} •{" "}
                      {v.broken.includes(a)
                        ? "Улика не найдена или выбрана дважды"
                        : "У этой пары разные результаты"}
                    </button>
                  ),
              )}
              {v.unreachable.map((x) => (
                <button
                  className="row bad"
                  key={x.id}
                  onClick={() => select("c" + c.clues.indexOf(x))}
                >
                  Недоступная улика • {x.title}
                </button>
              ))}
              {v.reachable && (
                <>
                  <hr />
                  <small>РЕШЕНИЕ ДЛЯ АВТОРА</small>
                  <ol>
                    {v.path.map((a) => (
                      <li key={a.out}>
                        {name(a.a)} + {name(a.b)} → {name(a.out)}
                      </li>
                    ))}
                    <li>
                      {c.theories[c.answer]}
                      <p>{c.proof.map(name).join(", ")}</p>
                    </li>
                  </ol>
                </>
              )}
            </>
          )}
        </aside>
      </div>
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
