# Components

This describes the components in the [Figma design system](https://www.figma.com/design/9JyD5Kcff7ySrjIiahuAXV), which is the visual source of truth. Values come from [tokens.json](tokens.json). Behavior is in [INTERACTIONS.md](INTERACTIONS.md).

The number after each component name is its Figma node ID. Color tokens are written without `color.semantic`. Padding is listed as top, right, bottom, left, or as vertical/horizontal. States that are not listed have no design.

## Shared rules

| Rule | Value |
|---|---|
| Hover | `surface.muted` fill. Applies to icon buttons, sidebar items, the replay button, the preview card footer and the page viewer header |
| Text hover | Text and arrow turn `text.default`, with no fill. Applies to disclosure triggers, trace rows and unselected timeline steps |
| Focus | 2px `border.focus` outline, 2px outside the control. Its corner radius is the control's radius plus 4px. The composer and search inputs have none |
| No hover change | Send, Stop, citation, tab |
| Disclosure arrow | Points right when closed and down when open, everywhere |
| Failure | The word "Failed" or "failed attempt" in `text.error`, weight 500 |
| Long text | Sidebar labels, addresses, tab names and the quoted reply stay on one line and end with an ellipsis. File names are cut in the middle, so the end stays. Composer text and sent messages wrap |

## Controls

### Icon button `5:43`

| Size | Corner | Used for |
|---|---|---|
| 32px | `radius.control` | Copy, Reply, Previous, Next, Hide panel |
| 32px round | `radius.full` | Remove reference |
| 36px | `radius.control` | Toggle sidebar |
| 38px | `radius.full` | Attach |

States: default, hover, focus. The icon is centered and can be swapped.

### Tooltip `5:44`

`surface.inverse` fill, `text.on-fill` text in `micro`, padding 3/8px, `radius.tooltip`. It sits 5px from its button: below Copy and Reply, above Stop.

### Composer action `5:73`

38px circle, `action.primary` fill, white icon. Variants: Send (arrow up, 16px) and Stop (square, 12px). States: default, focus, and empty for Send. With no text, Send has a `surface.current` fill and a `text.muted` icon. Stop shows its tooltip on hover and focus.

### Text button `5:82`

`text.link` in `caption-strong`, with a 1px underline. The underline is `link.underline` at rest and `link.underline-hover` on hover. States: default, hover, focus.

### Citation `5:104`

At least 22 by 22px, `surface.selected` fill, `text.link` number in `citation`, `radius.badge`. States: default, focus.

### Disclosure trigger `5:162`

At least 38px tall and as wide as its content, padding 0/10px, 8px gaps, `radius.panel`. Label in `body`, `text.muted`. The arrow is 12px and follows the label.

| Label | Extras |
|---|---|
| "Using browser" | Spinner before the label |
| "Used browser" | None |
| "Visited 12 pages," | "1 failed attempt" in `title`, `text.error` |

Variants: closed, open. States: default, hover, focus.

### Tab `5:178`

Label in `ui-strong` with a `micro` count, 6px apart. Unselected labels are `text.muted`. The selected label is `text.default` with a 1.5px `border.tab-active` underline. Counts are always `text.muted`. States: default, focus.

### Sidebar item `5:206`

At least 38px tall, padding 0/10px, 12px gap, `radius.sidebar-item`, label in `body`.

| Kind | Content | Default text |
|---|---|---|
| Action | 16px icon and label (New chat, Search) | `text.secondary`, or `text.default` when current |
| Chat | Label only | `text.secondary`, or `text.default` when current |

States: default, hover, current (`surface.current` fill), focus.

### Step marker `5:216`

24px circle with a 1.5px outline and a number in `micro-strong`. Captured is `status.captured` and failed is `status.failed`. Unselected markers have a white fill with a colored number. Selected markers are filled, with a white number.

### Replay tick `5:220`

18 by 4px, fully round. Played is `status.progress` and not played is `status.track`.

### Viewer label `5:222`

"Agent’s view" or "Recorded result", in `caption`, `text.muted`.

## App shell

### Sidebar `8:43`

21% of the window, between 240px and 300px wide. Full height, `surface.subtle` fill, 1px `border.divider` on the right, padding 16/14px, 2px between items. It holds New chat, Search, the label "Recents" (`caption`, `text.muted`, padding 28/10/6/10px) and the chats. On a new chat, New chat is current. In a chat, that chat is current. Without chats, the label is hidden.

### Chat header `8:45`

52px tall, padding 0/20px, 8px gap. Toggle sidebar in `text.secondary` and the chat title in `title`. The title is "New chat" until a request is sent.

### Search dialog `48:1204`

- 600px wide (`size.search-width`), 112px from the top, `surface.default` fill, `radius.dialog`, `shadow.dialog`, over `surface.scrim`. In small windows it keeps 16px at the sides.
- The input row is 60px tall, with `body` text and Close (16px icon). A 1px `border.divider` separates it from the list.
- Group labels are `caption`, `text.muted`. Rows (`48:1114`) are at least 44px tall, with a 16px icon, the title in `ui` and an optional excerpt in `caption`, `text.muted`. The match is semibold.
- The active row has a `surface.muted` fill and shows ↵. New chat shows its shortcut.
- The footer lists the keys in `caption`, `text.muted`. A key (`48:1084`) is `micro`, `text.muted`, padding 1/6px, `radius.xs`, with a 1px `border.divider` outline.

Variants: recents, results, no match.

## Conversation

| Component | Look | Variants and options |
|---|---|---|
| Greeting `7:3` | `greeting`, centered, 28px above the composer | Text |
| User message `7:7` | `surface.selected` fill, `text.on-user-message` in `body`, padding 11/18px, `radius.message` | Optional quote above the text: `caption-quote`, `text.quote`, 5px gap. Optional file cards above the bubble, aligned right, 8px gap |
| Assistant message `7:21` | No container, `assistant-message` | Plain; with a citation 4px after each claim |
| Response actions `7:53` | Two 32px icon buttons, 2px apart | Copy: default, copied (check icon, "Copied"), failed (copy icon, "Couldn’t copy") |
| Thinking status `7:58` | Spinner and "Thinking" in `body`, `text.muted`, 9px gap, at least 38px tall | None |
| System note `7:61` | `ui`, `text.muted` | Text, such as "You stopped this response." |
| Reply reference `7:70` | `surface.muted` fill, fully round, padding 2/4/2/13px, 9px gap. Reply icon (14px), quoted text in `caption`, Remove reference | Quoted text |

### Composer `7:220`

- White fill, 1px `border.composer` outline, `radius.composer`, `shadow.composer`.
- The input row is at least 54px tall, with 9px side padding and 6px gaps: Attach, input, then Send or Stop.
- With files, or text too long for one line, the input takes the full width and the buttons move to a row below it. The input grows to eight lines, then scrolls.
- Input text is `body`: `text.default` when typed, `text.placeholder` when empty.
- The placeholder is "Describe a task" on a new chat and "Ask a follow-up" in a chat.
- The maximum width is 680px on a new chat and 888px in a chat.
- An optional reply reference sits above the input row, 9px from the top and sides. File cards come after it, 12px from the top and sides.

Variants: Send or Stop, placeholder or typed text, one row or stacked. Focus shows only the text cursor.

The border has 1.36:1 contrast on white, so do not rely on it alone to show the input.

### File card `48:1236`

260px wide, `surface.muted` fill, `radius.card`, padding 8/18/8/8px, 10px gap. A 38px white tile with a 1px `border.divider` outline and `radius.control` holds a 16px icon. Beside it are the name in `caption-strong` and the type and size in `micro`, `text.muted`, such as "PDF · 1.1 MB".

In the composer, Remove is a 24px round button on the top right corner. It shows on hover and on keyboard focus.

States: default, hover, focus.

## Live run

### Detail row `8:62` and detail panel `8:144`

The panel has a `surface.muted` fill, `radius.panel`, padding 11/14px and 5px between rows. Each row has a `text.muted` label and a `text.default` value, both in `caption`, 14px apart. The label column is at least 64px wide and grows to the longest label.

| Content | Rows |
|---|---|
| Failed request | Request, Response, Message, Page after |
| Page | Page, Result |
| Saved papers | One row per paper. A failed one adds "Failed" before the value |

In All Steps the panel can end with a text button.

### Trace row `8:346`

The activity trace and All Steps share this row.

At least 38px tall, padding 7/12px, or 7/18px in All Steps, with text in `ui`. The action comes first and the arrow follows the last word, even when a long action wraps. The whole row can be clicked.

- **Settled:** the action is `text.secondary`. It turns `text.default` while the row is open.
- **Active:** the action is `ui-strong`, `text.default`.
- **Failed:** "Failed" in `ui-strong`, `text.error`, after the action.
- **Detail:** `text.muted`, after the action. Only the activity trace has it, for progress such as "1 of 8 saved". Below 320px it moves under the action.
- **Step number:** `caption`, `text.muted`, at the right edge. Only All Steps has it, because links and Evidence refer to steps by number.

A row never needs an outcome. In All Steps the open details show it as Result, or show the recorded response for a failure.

Variants: settled, active or failed, closed or open. States: default, hover, focus.

### Activity trace `8:502`

1px `border.divider` outline, `radius.run-card`, as wide as the run card. Rows are separated by 1px `border.row` lines. An open row shows its detail panel below, inset 12px from the sides and bottom. Examples: current, failed and stopped turns.

### Preview card `8:560`

1px `border.divider` outline, `radius.card`. The footer is at least 40px tall, with a globe icon, the tab name in `caption-strong`, and "Hide panel" or "Show panel" in `caption`, `text.muted`. The footer is a button, with the shared hover and focus.

| View | Page area | Shown when |
|---|---|---|
| Opening | 280 x 168px with four skeleton bars. The footer reads "Opening browser" | The browser is starting |
| Small | 280 x 168px | The side panel is open |
| Large | 520 x 320px | The side panel is hidden |

The page is drawn 640px wide and scaled down. An optional 2px `status.progress` load bar runs along the top.

### Side panel `8:583`

Shows the live browser during a run, and the run card’s page afterwards. 48% of the window, white, with a 1px `border.divider` on the left.

- **Header, 52px:** the browser tab (`surface.muted` fill, `radius.control`, globe icon, name in `caption`) and Hide panel. The step is never named here, because the chat shows it.
- **Address bar, 46px:** `surface.subtle` fill, decorative back, forward and reload, and a white address field with `radius.address`.
- **Page:** fills the rest.
- **Footer, at least 52px:** `surface.subtle` fill. After a run it holds the viewer bar. During one it appears only for a note, such as "Tamm 2021.pdf saved to Drive", in `caption`, `text.secondary`.

## Run card

### Run card `10:824`

White fill, 1px `border.divider` outline, `radius.run-card`. It grows to fit its content. The tab row has 18px side padding, 26px between tabs and a divider below. Under 360px wide both are 10px, so three tabs fit on one row beside the side panel.

| Tab | Content |
|---|---|
| Evidence | Timeline and page viewer, 14px padding and gap, or 10px when the card is under 750px wide. With the side panel open, the page viewer is only its header, below the steps |
| Failed Attempts | The same layout, with failed steps |
| All Steps | Trace rows separated by `border.row` lines |

The Failed Attempts tab can be removed for the reproduction version.

### Timeline step `10:103`

`radius.card`. The button row has padding 9/10/9/8px and a 10px gap, with a step marker and a title in `ui-strong`, `text.muted`. Steps are 6px apart.

- **Selected:** `surface.selected` fill, filled marker, the title in `text.default`, and a body in `caption`, `text.detail`, lined up with the title.
- **Failed:** adds "Failed" after the title. When selected, the body shows "What the agent tried", "What got in the way" and a "View in All Steps" text button.
- **Connector:** 1.5px `misc.timeline-connector`. Solid when the next step follows directly, dashed when steps were skipped, none after the last step.

States: default, hover, focus. Hover only darkens an unselected title. Focus outlines the button row only.

### Page viewer `10:384`

White fill, `radius.card`, 1.5px frame. The header and footer have a `surface.subtle` fill, and the page scrolls between them. The header is at least 46px tall: globe icon, site name in `caption-strong`, viewer label, and "Show panel" in `caption`, `text.muted`. All of it opens the side panel. The footer holds the viewer bar.

With the side panel open, only the header is left, without the label. It reads "Hide panel".

| View | Frame | Viewer bar |
|---|---|---|
| Agent’s view | Solid `border.frame` | Replay |
| Recorded result | Solid `border.frame` | Replay |
| Result without replay | Solid `border.frame` | "No actions were captured for this attempt." |
| Your exploration | Dashed `border.frame-exploring` | "Your exploration" and Reset. The header drops its label |

### Replay button `10:131`

At least 36px tall and `size.replay-button-min-width` (130px) wide, padding 0/10px, 8px gap, `radius.control`, label in `caption-strong`.

| Label | Icon | When |
|---|---|---|
| Replay actions | Play | Before playback, and on the last action |
| Pause | Pause | While playing |
| Resume | Play | Stopped partway |

States: default, hover, focus.

### Viewer bar `10:188`

A white card under the page, centered in the gray footer with 8/12px around it. Up to `size.viewer-bar-max-width` (520px) wide and at least `size.viewer-bar-min-height` (52px) tall, with a 1px `border.divider` outline, `radius.viewer-bar`, `shadow.composer` and padding 5/8px. It keeps its size and place in every state, so the page above stays still.

- **Replay:** replay button, Previous, Next, one tick per action 4px apart, then status text in `caption-status`, `text.muted`. Nothing beside the button moves when its label changes.
- **Your exploration:** the name in `caption-strong` over "The recorded run is unchanged." in `caption`, `text.muted`. At the right, "Reset to agent’s view" is a 36px `surface.inverse` button with `radius.control`, a `text.on-fill` label in `caption-strong` and a rotate-ccw icon.
- **No actions:** only the note.

| State | Button | Ticks | Status text |
|---|---|---|---|
| Not started | Replay actions | All filled | "3 actions recorded" |
| Playing | Pause | Filled up to the current action | The current action |
| Paused | Resume | Filled up to the current action | The current action |
| Finished | Replay actions | All filled | The last action |

## Recorded pages

Recorded page `6:417` holds pictures of the websites the agent visited. Their colors are under `color.content` and their corners under `recorded.radius`. Do not reuse either in the product.

| Page | Views |
|---|---|
| Article | Default, evidence, organization chosen, downloads off, references |
| Reading list | Default, evidence |
| Drive folder | Default, evidence |
| Failed result | "Failed", a heading, the raw response in `mono` and a note |
| Paper, search, journal contents, denied response | One view each |

Three product elements can appear on them:

- **Evidence ring:** `shadow.evidence-ring` around buttons, and `shadow.evidence-ring-tight` with a `surface.selected` fill on rows and counts.
- **Agent cursor:** `misc.agent-cursor` dart with rounded corners. It has no outline or halo. A bubble at its lower right says Reading, Clicking or Searching, in `caption-strong`. The small preview hides the bubble.
- **Reading tint:** `misc.agent-touch` over the words being read. The two access options share one band.
- **Click mark:** `shadow.evidence-ring` around the control, with one `misc.agent-touch` ripple. Searching gets the ring only.
- **In-page notice:** `surface.muted` fill, `recorded.radius.notice`, Geist text.

## Icons `0:1`

Use [Lucide](https://lucide.dev/icons) for every interface icon, from the `lucide-react` package through `foundation/Icon.tsx`. Do not draw or copy new SVG files. Icons take the current text color unless noted. Names in parentheses are the Figma components, where they differ.

| Lucide icon | Size | Stroke | Used for |
|---|---|---|---|
| message-circle | 16 | 1.25 | Chats in Search |
| square-pen (compose), search | 16 | 1.25 | New chat, Search |
| panel-left (sidebar) | 16 | 1.25 | Toggle sidebar, in `text.secondary` |
| copy, check, reply | 16 | 1.25 | Response actions, in `text.muted` |
| paperclip | 16 | 1.25 | Attach, in `text.secondary` |
| arrow-up | 16 | 1.25 | Send |
| globe, reply (reply-small) | 14 | 1.25 | Browser tab and site name, reply reference |
| rotate-ccw | 14 | 1.25 | Reset to agent’s view |
| file-text, file-image, file-archive | 16 | 1.25 | File cards, in `text.secondary` |
| chevron-right, chevron-down | 12 | 1.5 | Closed and open disclosures |
| chevron-left, chevron-right | 16 | 1.25 | Previous, Next |
| x (close) | 16 | 1.25 | Hide panel, in `text.secondary`, and Close search |
| x (close) | 12 | 1.5 | Remove reference, Remove file |
| square (stop) | 12 | 1.5, filled | Stop |
| chevron-left, chevron-right, rotate-cw (browser-controls) | 16, 16, 14 | 1.25 | Decorative browser buttons. `text.muted`, with forward in `misc.icon-inactive` |

These stay as custom drawings in `foundation/assets/`, because they are part of the study's replay or have no Lucide match.

| Drawing | Size | Stroke | Used for |
|---|---|---|---|
| play, pause | 12 | Solid | Replay button |
| spinner | 14 | 1.5 | Thinking, Using browser. `status.track` ring with a `status.progress` arc |
| agent-cursor | 22 x 22 | Solid | Agent position |

## Finished-run screen

[Figma frame 10:1168](https://www.figma.com/design/9JyD5Kcff7ySrjIiahuAXV?node-id=10-1168) shows how the parts fit together at 1440 x 1080.

- The sidebar is fixed. The main column stacks the chat header, the conversation and the composer.
- Only the conversation scrolls. Its padding is 20/32/28/32px, and its content is centered.
- The composer is 888px wide, the run card 860px and the text column 840px, all centered.
- Space above each block: next message 56px, acknowledgment 38px, run summary 10px, run card 8px, response 18px, response actions 6px.
- The composer area has 32px side padding and 22px below. At 1200px and below, both side paddings are 16px.
