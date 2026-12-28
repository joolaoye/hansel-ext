# HANSEL-ext

A research prototype that replays one scripted run, in which a web agent saves seven of eight papers. Send any text to start it. The run takes about 30 seconds, then the response links to the recorded evidence. Nothing connects to a real site.

## Local development

Use Node 22.12 or later and npm on macOS or Linux. Install with `npm ci`, then run `npm run dev`. Electron downloads its runtime on first use. The built app runs offline with `npm run build` followed by `npm start`.

The default condition is reproduction. Run `HANSEL_CONDITION=extension npm run dev` for the extension. The only difference is the tab list exposed by the sandboxed preload. Invalid condition names fail at launch.

- `npm test` checks the fixture, runner, conversation, viewer, condition configuration and CSS token aliases.
- `npm run test:electron` type-checks, builds and runs both conditions in Electron. It checks that they match apart from the added tab, and covers Stop, the live and side panels, citations, replay, exploration, Reset, chats, search, keyboard focus, Copy and narrow layouts. Screenshots are in `test-results/`. It briefly replaces the clipboard's text.

To check a renderer module by itself, run `npm run workbench -- --port 5181` and open its development page, such as `/viewer/dev.html`. These pages are not part of the Electron build.

## Integration boundaries

Read [AGENTS.md](AGENTS.md), the linked handoff and [interaction decisions](design-system/INTERACTIONS.md#eighth-paper-recording) first.

- The lead owns build configuration, the Electron main process and preload, shared contracts, `src/renderer/App.tsx`, foundation and integration tests. `App.tsx` joins the conversation to the viewer.
- The lead also owns `src/fixtures/`, `src/renderer/contracts.ts` and the shared controls in `src/renderer/foundation/`.
- Run execution owns `src/runner/`. Consume one frozen recording. Emit ordered events through `RunSource`. Cancellation preserves only the emitted history.
- Conversation owns `src/renderer/chat/` and `src/renderer/live/`. Hiding the side panel changes layout without cancelling the run.
- Evidence owns `src/renderer/viewer/` and `src/renderer/recorded-pages/`. Recorded pages are local React components behind `PageView`, with their own state and styles. A live harness can replace them with an isolated frame. Keep exploration values separate. Never navigate to a display address or treat a response as a captured page.

Use one-based step IDs and zero-based action indices. Targets name elements inside a local snapshot. Reading the access options targets the group, with no click on either control. Live durations belong to each action. Replay uses the independent 1500ms timer.

The Vite plugin compiles [tokens](design-system/tokens.json) into CSS custom properties. Use semantic roles such as `--color-semantic-text-default`, `--typography-body`, `--space-8` and `--radius-card`. Icons come from `lucide-react` through `foundation/Icon.tsx`. The few SVGs left in `src/renderer/foundation/assets/` are custom drawings from the [approved Figma file](https://www.figma.com/design/9JyD5Kcff7ySrjIiahuAXV/?node-id=10-1168). The replay icon is the original 12px play component, node 4:73.
