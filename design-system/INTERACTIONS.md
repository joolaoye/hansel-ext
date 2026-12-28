# Interactions

How the interface behaves. The look of each state is in [COMPONENTS.md](COMPONENTS.md), and durations and curves are in [tokens.json](tokens.json) under `motion`.

## Run lifecycle

| Phase | Starts when | Shows | Ends when |
|---|---|---|---|
| New | First load, or New chat | Greeting, 680px composer, Send | The person sends text |
| Thinking | Text is sent | User message, spinner, Stop | 600ms |
| Acknowledging | After thinking | The acknowledgment | 400ms |
| Opening | After the acknowledgment | "Using browser" and the skeleton preview | 500ms |
| Running | The browser is open | Live preview, live panel, activity trace | The last action ends, or Stop |
| Folding | The run finishes | The panel closes and the preview collapses | 420ms with the panel open, 300ms without |
| Done | After folding | "Visited 12 pages, 1 failed attempt", the response, Copy, Reply | It stays |
| Stopped | Stop, at any point from thinking to running | "You stopped this response.", and "Used browser" if the browser had opened | The person sends text |

The run is scripted. Any text starts the same run, and the typed text becomes the message. Each action lasts 1300ms, except opening a paper (750ms), saving it (850ms), a timeout (1700ms) and the refused download (2200ms).

## Composer

| Input | Result |
|---|---|
| Enter or Send, with text, on a new or stopped chat | Starts a run. A stopped turn stays above the new one |
| Enter or Send, with text, after a response | Adds the message, with its quote if replying, then a note that follow-ups are not answered |
| Enter or Send, with no text | Sends nothing. Send is gray until there is text. Focus returns to the input |
| Enter while the agent works | Sends nothing. The draft is kept |
| Enter or Send during folding | Sends nothing. The draft is kept until folding finishes |
| Shift+Enter | Adds a line. The input grows to eight lines, or a quarter of the window, then scrolls |
| Attach | Opens the file picker. Chosen files appear as cards above the input, each with a Remove button, and focus returns to the input |
| Enter while composing text with an input method | Does not send |
| Escape while replying | Removes the reply reference |
| Stop | Stops the run. Focus returns to the input |

The input is never disabled. The composer stays in place while the conversation scrolls.

## Activity and side panel

- The activity trace is closed by default. Only the person opens it.
- Rows appear as each job begins. The active job is in the present tense and medium weight. Settled jobs are in the past tense and regular weight.
- Steps 10 to 12 share the row "Found the eighth paper". A failed row shows no detail until the response arrives, then "Download the PDF", "Failed" and "Access denied".
- A stopped row keeps the present tense in regular weight, such as "Saving papers to Drive, 4 of 8 saved".
- The conversation follows new content only while it is within 48px of the bottom. Opening the trace or one of its rows stops this, so the reading position holds.
- The preview footer hides or shows the side panel. The panel also has a close button. Hiding the panel enlarges the preview.
- The preview footer is disabled while the browser opens.
- Live pages can be watched but not used.
- The panel opens again at the start of each run.

## Run card

| Action | Result |
|---|---|
| Select "Visited 12 pages…" | Opens or closes the card. The first opening shows Evidence at its first step |
| Collapse and reopen the card | Pause playback and retain the selected tab and step |
| Select a tab | Switches view and clears replay and exploration. Failed Attempts starts at the first failure. Evidence keeps its last step |
| Left or Right arrow on a tab | Move focus and selection between the tabs available in this condition |
| Home or End on a tab | Move focus and selection to the first or last available tab |
| Select a timeline step | Shows that page from the top and clears replay and exploration |
| Citation 1 | Opens Evidence at step 9 and scrolls the card into view |
| Citation 2 | Opens All Steps with step 13 expanded and focused |
| View in All Steps | Opens All Steps with that step expanded and focused |
| View this page in Evidence | Opens Evidence at that step |
| View the page before it | Opens Evidence at the last page captured before the failure |
| Select an All Steps row | Opens or closes its details, where the result is. Several can be open |

The card changes height with its tab. Content below moves with it and never overlaps.

### Eighth-paper recording

Both conditions use one recording. The first expansion selects Evidence step 1. Evidence contains steps 1, 9 and 12. Only the extension inserts Failed Attempts between Evidence and All Steps. Both conditions include the same 14 All Steps rows and both citations.

| Step | Recorded actions in order | Replay surface |
|---|---|---|
| 1 | Open the reading list → read eight titles → locate row 8 | Evidence |
| 2–8 | Open each paper → save its PDF to Drive | None |
| 9 | Open the Drive folder → check filenames → read “7 files” | Evidence |
| 10 | Search for the eighth paper | None |
| 11 | Open the journal issue | None |
| 12 | Click “Slow Water” in the issue → open the article → read the access options | Evidence |
| 13 | Click Download PDF on the article → receive 403 Forbidden | Failed Attempts |
| 14 | End the run with seven saved papers | None |

Step 12 highlights both controls. Reading them does not activate either one. Step 13 starts on the article and ends on a recorded response with no captured page. Its All Steps row in both conditions links back to step 12. Keep the untried option visible without adding a conclusion about it.

### Replay

| State | Button | Pressing it |
|---|---|---|
| Not started | Replay actions | Starts at the first action |
| Playing | Pause | Stops on the current action |
| Stopped partway, including after Previous or Next | Resume | Continues from the current action |
| On the last action | Replay actions | Starts again at the first action |

- Playback moves one action every 1500ms and stops on the last.
- Previous and Next pause playback, and stop at the first and last actions.
- Before playback the page shows its end state. Previous goes to the second-to-last action and Next to the first.
- The status text names the current action. Before playback it gives the total, such as "3 actions recorded".
- Previous, Next, the ticks and the status text stay in the same place in every state.
- The agent cursor moves to the control being used. The page scrolls if that control is out of view. When the agent reads the access options, the cursor's tip rests between the two buttons, so neither looks chosen.
- On arrival, the cursor says what the agent is doing. **Reading** sweeps a tint over the words. **Clicking** rings the control, presses it in and sends out a ripple. **Searching** rings the search box. Each action in the recording says which one it is, and both versions show the same.
- On a new live page the cursor is already in place, so nothing waits for it.
- An attempt with no recorded actions shows a note instead of the controls.

In Evidence, rings mark what the agent read before playback and on the last action. They are hidden during the actions between and during exploration.

### Exploration

- Using a control on a recorded page pauses playback and starts an exploration. In the bar under the page, "Your exploration" and "Reset to agent’s view" take the place of the replay controls. The frame in the card becomes dashed.
- "Reset to agent’s view" discards the exploration. Evidence returns to the step’s final recorded page and highlights. Failed Attempts returns to the exact paused action. Neither changes the recording. The focus moves to the replay button.
- The article’s Download PDF, organization and tab controls can be used. Links on the other recorded pages are shown but do nothing.
- Download PDF and choosing an organization both end in a notice, because the viewer is not connected to a real site.

### Side panel

- "Show panel" moves the page and the bar under it to the side panel. The card keeps the steps and "Hide panel", so the page is never shown twice.
- The replay position, exploration and Reset carry over both ways.
- Selecting a step, or following a link to one, changes the page in the panel.
- The panel stays open between Evidence and Failed Attempts. It slides away in All Steps, which has no page, and while the card is collapsed. It comes back afterwards.
- Show panel and Hide panel are the same button, so it keeps the focus. The panel’s close button returns the focus to it.
- Opening or closing the panel keeps the card in view. When there is room, the answer below it stays in view too.

## Chats

- **New chat** (⌘N) opens an empty chat and focuses its composer. The finished chat stays in Recents, newest first. There is only one empty chat, and it keeps its draft.
- A chat joins Recents when its first message is sent. It is named after that message. The recorded request is named "Save eight papers to Drive".
- Opening another chat does not stop a run. Each chat keeps its scroll position, open tab, selected step and draft. Replay pauses when its chat is hidden.
- Chats last until the app closes.

## Search

- **Search** (⌘K) opens a dialog over the dimmed app and focuses its input. It lists recent chats, then New chat.
- Typing narrows the list to chats whose title or messages contain the text, ignoring case. The match is bold, with the message it came from. A response can be found once it is shown.
- With no match it says No chats match “invoice”.
- Up and Down move through the list and wrap. Hover moves the same highlight. Enter or a click opens the chat and focuses its composer.
- Escape, ⌘K, the close button or a click outside closes it. Focus returns to where it was.
- Shortcuts use Ctrl outside macOS.

## Copy and Reply

- **Copy:** the icon becomes a check and the tooltip reads "Copied" for 2 seconds. If copying fails, the icon stays and the tooltip reads "Couldn’t copy" for 2 seconds.
- **Reply:** adds the reply reference to the composer and moves focus to the input. Its close button or Escape removes it.

## Hover and focus

- Hover fills icon buttons, sidebar items, the replay button, the preview footer and the page viewer header with `surface.muted`. Disclosure triggers and trace rows only darken their text. Text buttons darken their underline.
- An unselected timeline step darkens its title. Send, Stop, tabs and citations do not change on hover.
- Copy, Reply and Stop show a tooltip on hover and on keyboard focus.
- Every control shows the 2px outline on keyboard focus, except the composer and search inputs. Their text cursor shows the focus.
- Nothing may cut off a focus outline, including the lists that hold activity rows and All Steps rows.

## Motion

| Movement | Token | Duration | Curve | Reduced motion |
|---|---|---|---|---|
| Tooltip, search dialog | `tooltip` | 120ms | `ease` | Instant |
| Greeting fades out | `greeting` | 160ms | `ease` | Instant |
| Run card, thinking, working block and loaded page fade in | `fade-in` | 220ms | `ease-out` | None |
| Disclosure or trace row opens or closes. A link opens it at once | `fold` | 300ms | `standard` | Instant |
| User message rises 12px and fades in | `message-rise` | 300ms | `standard` | None |
| Side panel, composer width, preview size, new-chat space | `panel` | 420ms | `standard` | Instant |
| Assistant message revealed left to right | `message-reveal` | 450ms | `linear` | None |
| Page load bar | `load-bar` | 500ms | `ease-out` | Not shown |
| Agent cursor travels | `cursor` | 400ms | `standard` | Jumps |
| Agent's word and ring appear | `tooltip` | 120ms | `ease` | Instant |
| Tint crosses what the agent reads | `agent-read` | 600ms | `ease-out` | Instant |
| Click ripple, and the control pressing in | `agent-click` | 450ms | `ease-out` | None |
| Spinner, repeating | `spinner` | 900ms | `linear` | Still ring |
| Skeleton pulse, repeating | `skeleton-pulse` | 1100ms | `ease-in-out` | Still |

`standard` is `cubic-bezier(0.3, 0.7, 0.2, 1)`. Disclosure arrows turn instantly. Timed steps keep their pace with reduced motion.

## Accessibility

- Give every button and input an accessible name. Icon buttons use their action, such as "Previous action".
- Announce Thinking, the viewer bar’s status and the copy result with `role="status"`. Use `aria-live="polite"` on the acknowledgment and the activity trace.
- Use `aria-expanded` on disclosures, `aria-current` on the current chat and timeline step, and `aria-selected` on tabs.
- Hide the decorative browser buttons from assistive technology.
- Never use color as the only sign of failure.
- Text needs at least 4.5:1 contrast. The composer placeholder is the closest to that limit, at 4.61:1.
- The composer outline is 1.36:1, so the placeholder, Attach and Send must identify the input.

## Responsive behavior

| Width | Change |
|---|---|
| Above 900px | Sidebar, chat and side panel side by side |
| 900px and below | The sidebar is hidden. The side panel moves above the chat, at 48% of the height |
| 700px and below | The timeline is at most 260px tall and scrolls |

At every width the conversation scrolls and the composer stays in view.

## Prototype scope

Attach shows each file’s name, type and size in the composer and above the sent message. The files are never opened, and the scripted run ignores them. A message still needs text. At 900px and below the sidebar stays hidden, so New chat and Search need their shortcuts. Keep the existing follow-up note. No narrow reference screens are available.

Defer the following until a later design review.

- Pressed and disabled looks.
- Tooltips for the other icon buttons.
- Product errors, such as a failed send or a lost connection.
- Answers to follow-up messages.
- A dark theme.
