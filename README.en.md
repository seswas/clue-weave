[Русский](README.md) | English

# ClueWeave

A local-first mystery editor built with React, TypeScript and Vite. Double-click [Пустая витрина.html](Пустая%20витрина.html) to play the included 3–5 minute mystery offline. No server or install is needed to play.

![ClueWeave case editor with the demo investigation](editor.png)

## Run the editor

Use Node.js 24 and npm. From this directory:

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. The demo is the initial draft. **Играть в демо** always plays the original mystery. **Дело → Пройти своё дело** plays your current work.

1. Use **Проект → Новое дело** for a blank project. Export JSON first to preserve an existing draft. Autosave stores one draft in localStorage per browser origin.
2. Enter a title and opening brief. Add clues and mark the ones visible at the beginning. Select a card to edit its text or icon.
3. Add a rule with two distinct inputs and one result. Select a colored connection or use **Правила** to edit it. The board arranges itself. Scroll to pan, or use the zoom controls. Tab and Enter or Space operate buttons and connections.
4. Under **Развязка**, choose the correct theory, check the exact set of supporting clues and write the ending.
5. **Validate** computes reachable clues until no more can be added. Broken and conflicting rules are excluded. Fix errors before exporting. Unreachable optional clues are warnings. The walkthrough is for authors only.
6. **Скачать игру в HTML** embeds a player, styles and escaped JSON in one file. Share that file with players. Keep a separate JSON export for editing. As with any client-only game, someone inspecting the source can read the answer.

Players select two cards and press **Объединить**. A miss or repeat costs nothing. **Раскрыть дело** accepts a theory and the required number of supporting cards. You can retry or go back to the clues. Reloading starts a fresh investigation.

## Build and test

```sh
npm run build
npm test
npm run e2e
```

The build creates a standalone player bundle in `runtime/`, type-checks the project and builds the editor into `dist/`. Restart the dev command after changing player code or styles to refresh the embedded bundle.

- `game.ts` handles pairs, verdicts and project parsing. `check.ts` computes reachability and traces a route. Both are UI-independent.
- Unit tests cover both input orders, repeats, misses, a reversed chain, a closed cycle, missing references and conflicting results.
- The end-to-end test uses Playwright Core with installed Microsoft Edge (set BROWSER=chrome for installed Chrome). It runs a temporary Vite preview for the editor, regenerates editor.png and the demo through the export button, then stops the preview. It opens the downloaded file via file:// in an offline mobile-sized context, checks a wrong verdict and a successful retry, and asserts zero external requests.
