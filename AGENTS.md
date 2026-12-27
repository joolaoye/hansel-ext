# HANSEL-ext

Study whether a dedicated Failed Attempts tab helps people verify a web agent’s explanation for an incomplete task without extra effort.

## Before starting

1. Read the [Notion handoff](https://app.notion.com/p/4433d6df6eca81e286c0c49d79c2316e) and relevant linked specs for research decisions, current scope and acceptance checks.
2. Inspect the checkout, including uncommitted changes. Git shows what exists. Preserve work in progress.
3. Use the [approved Figma design](https://www.figma.com/design/9JyD5Kcff7ySrjIiahuAXV/?node-id=10-1168) for visuals. Read `DESIGN.md` and the files in `design-system/`. Preserve semantic aliases in `tokens.json`, follow `COMPONENTS.md` for states and `INTERACTIONS.md` for behavior. Flag conflicts before changing a decision.

## Protect the comparison

- Use one codebase and one scripted eighth-paper run. Keep the prompt, trace, answer, counts, citations and selected evidence identical. Only the extension inserts **Failed Attempts** between **Evidence** and **All Steps**.
- Open Evidence at step 1 on first expansion. Show steps 1, 9 and 12 there. Both versions show 12 pages visited, one failed attempt and all 14 steps. Citations open Evidence at 9 and All Steps at 13.
- Keep institutional access visible on the article. Let reviewers discover it was untried. Never imply it would have worked.

## Plan and coordinate

- Electron is confirmed. React, TypeScript, electron-vite and CSS Modules are proposed. Keep the renderer, run execution and replay separate behind typed interfaces. Isolate recorded pages. The first walkthrough needs no live backend.
- Before implementation, present a brief plan covering contracts, file ownership, integration order and tests. Wait for Joshua’s review before writing code or delegating.
- If parallel work is approved, one lead owns shared contracts and integration. Assign distinct files to each contributor. Everyone reads the handoff. Only the lead updates it at milestones with verified progress, decisions, blockers and next steps.

## Verify changes

Use `figma-design-to-code` for UI work and `agent-browser` to check rendered states. Compare both versions with Figma at desktop size and test narrow layouts and keyboard focus against the interaction spec. Preserve the replay icon.

Check that Stop retains the partial trace, closing the preview lets the run continue, and replay stays within one step. Interaction must pause playback and show **Your exploration**. Reset must restore the recorded state without changing the trace. Report what you tested and what remains unverified.
