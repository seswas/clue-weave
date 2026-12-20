import { preview } from "vite";
import { chromium } from "playwright-core";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  channel: process.env.BROWSER || "msedge",
});
try {
  const server = await preview({ preview: { host: "127.0.0.1" } });
  const p = await browser.newPage({ viewport: { width: 1440, height: 960 } });
  p.setDefaultTimeout(4500);
  p.on("pageerror", console.error);
  try {
    await p.goto(server.resolvedUrls.local[0]);
    await p.getByText("Играть в демо").waitFor();
    await p.screenshot({ path: "editor.png" });
    await p.getByRole("button", { name: "Правило 1", exact: true }).press("Enter");
    await p.getByText("Настройка правила").waitFor();
    const dl = p.waitForEvent("download");
    await p.getByText("Скачать игру в HTML").click();
    await (await dl).saveAs("Пустая витрина.html");
  } finally {
    await server.close();
    await p.close();
  }
  const ctx = await browser.newContext({
    offline: true,
    viewport: { width: 390, height: 844 },
  });
  const page = await ctx.newPage();
  page.setDefaultTimeout(5000);
  const requests = [];
  page.on("request", (r) => {
    if (!r.url().startsWith("file:")) requests.push(r.url());
  });
  page.on("pageerror", console.error);
  await page.goto(pathToFileURL("Пустая витрина.html").href);
  const click = async (...names) => {
    for (const name of names)
      await page.getByText(name, { exact: true }).click();
  };
  await click(
    "Замок витрины",
    "Латунный ключ",
    "Объединить",
    "Фото гостя",
    "План этажа",
    "Объединить",
    "Отражение",
    "Инструкция",
    "Объединить",
    "Журнал весов",
    "Доступ Инес",
    "Объединить",
    "Раскрыть дело",
  );
  await page.getByRole("radio").first().check();
  await click("Квитанция", "Журнал весов", "Доступ Инес", "Проверить версию");
  await page.getByText(/Попробуйте ещё раз/).waitFor();
  await page.getByRole("radio").last().check();
  await click("Проверить версию");
  await page.getByText("Дело раскрыто").waitFor();
  assert.deepEqual(requests, []);
  console.log("Offline file solved, retry passed, zero external requests");
} finally {
  await browser.close();
}
