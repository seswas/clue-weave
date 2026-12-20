import React from "react";
import type { Case } from "./game";
import { Mark } from "./ui";
import { check } from "./check";
export const colors = ["#58dfbe", "#ad93ff", "#ffbc71", "#68b9ff", "#f589ad"];
export function Board({
  c,
  select,
  current,
  zoom,
}: {
  c: Case;
  select: (s: string) => void;
  current: string;
  zoom: number;
}) {
  const v = check(c),
    depth = new Map<string, number>();
  c.clues.filter((x) => x.start).forEach((x) => depth.set(x.id, 0));
  for (let i = 0; i < c.clues.length; i++)
    for (const r of c.rules) {
      if (depth.has(r.a) && depth.has(r.b) && !depth.has(r.out))
        depth.set(r.out, 1 + Math.max(depth.get(r.a)!, depth.get(r.b)!));
    }
  const cols = c.clues.map((x) => depth.get(x.id) ?? 0);
  const rows = Math.max(
    1,
    ...cols.map((d) => cols.filter((x) => x === d).length),
  );
  const W = 236 * Math.max(0, ...cols) + 220,
    H = rows * 112 + 34;
  const pos = cols.map((d) => ({ x: d * 236 + 24, y: 0 }));
  const point = (id: string) => pos[c.clues.findIndex((x) => x.id === id)];
  for (let d = 0; d <= Math.max(0, ...cols); d++) {
    const group = c.clues.filter((_, i) => cols[i] === d);
    let floor = 73;
    group.forEach((x, j) => {
      const r =
        d &&
        c.rules.find((r) => r.out === x.id && point(r.a)?.y && point(r.b)?.y);
      const target = r ? (point(r.a).y + point(r.b).y) / 2 : 73 + j * 112;
      point(x.id).y = Math.max(
        floor,
        Math.min(target, H - 73 - 112 * (group.length - j - 1)),
      );
      floor = point(x.id).y + 112;
    });
  }
  const scale = zoom / 100;
  return (
    <div className="scroll">
      <div style={{ width: W * scale, height: H * scale, margin: "auto" }}>
        <div
          style={{
            width: W,
            height: H,
            position: "relative",
            transform: "scale(" + scale + ")",
            transformOrigin: "top left",
          }}
        >
          <svg width={W} height={H}>
            {c.rules.map((r, i) => {
              const a = point(r.a),
                b = point(r.b),
                o = point(r.out);
              if (!a || !b || !o) return null;
              const color = v.conflicts.includes(r) ? "#ff657d" : colors[i % 5],
                x = o.x - 32,
                y = o.y;
              const line = (p: typeof a) => {
                const start = p.x + 172;
                return (
                  "M" +
                  start +
                  " " +
                  p.y +
                  " C" +
                  (start + 45) +
                  " " +
                  p.y +
                  " " +
                  (x - 40) +
                  " " +
                  y +
                  " " +
                  x +
                  " " +
                  y
                );
              };
              const d = line(a) + " " + line(b) + " L" + o.x + " " + y;
              return (
                <g
                  key={i}
                  role="button"
                  tabIndex={0}
                  aria-label={"Правило " + (i + 1)}
                  onClick={() => select("r" + i)}
                  onKeyDown={(e) => {
                    if (["Enter", " "].includes(e.key)) select("r" + i);
                  }}
                  stroke={color}
                  fill="none"
                >
                  <path d={d} stroke="transparent" strokeWidth="18" />
                  <path d={d} strokeWidth={current === "r" + i ? 4 : 2} />
                  {[a, b].map((p, j) => (
                    <circle
                      key={j}
                      cx={p.x + 172}
                      cy={p.y}
                      r="4"
                      fill={color}
                    />
                  ))}
                  <circle cx={x} cy={y} r="10" fill="#141922" strokeWidth="2" />
                  <path
                    d={"M" + (x - 4) + " " + y + "h8m-4 -4v8"}
                    strokeWidth="1.7"
                  />
                </g>
              );
            })}
          </svg>
          {c.clues.map((x, i) => (
            <button
              key={x.id}
              className={"node " + (current === "c" + i ? "active" : "")}
              style={
                {
                  left: pos[i].x,
                  top: pos[i].y - 40,
                  "--tone": v.unreachable.includes(x)
                    ? "#ff7488"
                    : colors[
                        Math.max(
                          0,
                          c.rules.findIndex((r) =>
                            x.start
                              ? r.a === x.id || r.b === x.id
                              : r.out === x.id,
                          ),
                        ) % 5
                      ],
                } as React.CSSProperties
              }
              onClick={() => select("c" + i)}
            >
              <Mark x={x} />
              <small>
                {v.unreachable.includes(x)
                  ? "Недоступна"
                  : x.start
                    ? "Старт"
                    : "Вывод"}{" "}
                · {String(i + 1).padStart(2, "0")}
              </small>
              <b>{x.title || "Без названия"}</b>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
