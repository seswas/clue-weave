import script from "./runtime/game.js?raw";
import css from "./runtime/game.css?raw";
import type { Case } from "./game";
export function html(c: Case) {
  return `<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}</style><div id="root"></div><script type="application/json" id="data">${JSON.stringify(c).replaceAll("<", "\\u003c")}</script><script>${script.replace(/<\/script/gi, "<\\/script")}</script></html>`;
}
export function save(name: string, body: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([body], {
      type: name.endsWith("html") ? "text/html" : "application/json",
    }),
  );
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
