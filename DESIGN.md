---
version: alpha
name: HANSEL
description: A chat with an agent that uses a browser, and the record of what it saw, did and could not do.
colors:
  primary: "{colors.action.primary}"
  palette:
    gray-01: "#17191C"
    gray-02: "#3B4048"
    gray-03: "#45494F"
    gray-04: "#5F646B"
    gray-04b: "#757575"
    gray-04a: "#858A92"
    gray-05: "#B9BFC8"
    gray-06: "#C3C9D1"
    gray-07: "#C9CED6"
    gray-09: "#D5DAE1"
    gray-10: "#D9DDE2"
    gray-13: "#E6E8EB"
    gray-14: "#E8EAED"
    gray-15: "#ECEEF1"
    gray-17: "#F0F1F3"
    gray-18: "#F3F4F6"
    gray-19: "#F7F8F9"
    gray-20: "#FFFFFF"
    blue-01: "#14233F"
    blue-02: "#17418F"
    blue-03: "#4A5C80"
    blue-04: "#2459C4"
    blue-05: "#3B76E8"
    blue-06: "#B4CBF5"
    blue-07: "#E9F1FE"
    green-01: "#1B7A43"
    red-01: "#B92C25"
  text:
    default: "{colors.palette.gray-01}"
    secondary: "{colors.palette.gray-03}"
    detail: "{colors.palette.gray-02}"
    muted: "{colors.palette.gray-04}"
    on-user-message: "{colors.palette.blue-01}"
    quote: "{colors.palette.blue-03}"
    link: "{colors.palette.blue-04}"
    link-hover: "{colors.palette.blue-02}"
    on-fill: "{colors.palette.gray-20}"
    error: "{colors.palette.red-01}"
    placeholder: "{colors.palette.gray-04b}"
  surface:
    default: "{colors.palette.gray-20}"
    subtle: "{colors.palette.gray-19}"
    muted: "{colors.palette.gray-18}"
    current: "{colors.palette.gray-14}"
    selected: "{colors.palette.blue-07}"
    inverse: "{colors.palette.gray-01}"
    scrim: "rgba(23, 25, 28, 0.32)"
  border:
    divider: "{colors.palette.gray-13}"
    row: "{colors.palette.gray-15}"
    frame-exploring: "{colors.palette.gray-01}"
    control: "{colors.palette.gray-04a}"
    tab-active: "{colors.palette.gray-01}"
    focus: "{colors.palette.blue-04}"
    frame: "{colors.palette.gray-10}"
    composer: "{colors.palette.gray-10}"
  action:
    primary: "{colors.palette.blue-04}"
  link:
    underline: "{colors.palette.blue-06}"
    underline-hover: "{colors.palette.blue-04}"
  status:
    captured: "{colors.palette.green-01}"
    failed: "{colors.palette.red-01}"
    progress: "{colors.palette.blue-04}"
    track: "{colors.palette.gray-09}"
  evidence:
    highlight: "{colors.palette.blue-05}"
    highlight-gap: "{colors.palette.gray-20}"
  misc:
    timeline-connector: "{colors.palette.gray-07}"
    scrollbar-thumb: "{colors.palette.gray-06}"
    icon-inactive: "{colors.palette.gray-05}"
    skeleton-title: "{colors.palette.gray-14}"
    skeleton-line: "{colors.palette.gray-17}"
    agent-cursor: "{colors.palette.blue-04}"
    agent-touch: "rgba(59, 118, 232, 0.18)"
typography:
  greeting:
    fontFamily: "Geist, 'Helvetica Neue', Arial, sans-serif"
    fontSize: 26px
    fontWeight: 500
    lineHeight: 1.3
  recorded-error-title:
    fontFamily: "Geist, 'Helvetica Neue', Arial, sans-serif"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 1.25
  recorded-doc-title:
    fontFamily: "Geist, 'Helvetica Neue', Arial, sans-serif"
    fontSize: 22.5px
    fontWeight: 600
    lineHeight: 1.5
  assistant-message:
    fontFamily: "Geist, 'Helvetica Neue', Arial, sans-serif"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 1.6
  body:
    fontFamily: "Geist, 'Helvetica Neue', Arial, sans-serif"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.5
  title:
    fontFamily: "Geist, 'Helvetica Neue', Arial, sans-serif"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 1.5
  ui:
    fontFamily: "Geist, 'Helvetica Neue', Arial, sans-serif"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.5
  ui-strong:
    fontFamily: "Geist, 'Helvetica Neue', Arial, sans-serif"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 1.5
  caption:
    fontFamily: "Geist, 'Helvetica Neue', Arial, sans-serif"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 1.5
  caption-strong:
    fontFamily: "Geist, 'Helvetica Neue', Arial, sans-serif"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 1.5
  caption-status:
    fontFamily: "Geist, 'Helvetica Neue', Arial, sans-serif"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 1.35
  caption-quote:
    fontFamily: "Geist, 'Helvetica Neue', Arial, sans-serif"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 1.45
  micro:
    fontFamily: "Geist, 'Helvetica Neue', Arial, sans-serif"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 1.5
  micro-strong:
    fontFamily: "Geist, 'Helvetica Neue', Arial, sans-serif"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 1.5
  citation:
    fontFamily: "Geist, 'Helvetica Neue', Arial, sans-serif"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 1.6
  mono:
    fontFamily: "'Geist Mono', Menlo, monospace"
    fontSize: 13.5px
    fontWeight: 400
    lineHeight: 1.7
  mono-raw:
    fontFamily: "'Geist Mono', Menlo, monospace"
    fontSize: 14.25px
    fontWeight: 400
    lineHeight: 1.7
rounded:
  xs: 4px
  sm: 8px
  md: 12px
  lg: 16px
  xl: 20px
  full: 9999px
  tick: "{rounded.full}"
  skeleton: "{rounded.xs}"
  tooltip: "{rounded.sm}"
  badge: "{rounded.sm}"
  control: "{rounded.sm}"
  viewer-bar: "{rounded.lg}"
  panel: "{rounded.md}"
  card: "{rounded.md}"
  address: "{rounded.md}"
  run-card-inner: 15px
  run-card: "{rounded.lg}"
  round-control: "{rounded.full}"
  message: "{rounded.lg}"
  composer: "{rounded.xl}"
  sidebar-item: "{rounded.md}"
  dialog: "{rounded.xl}"
  recorded:
    row: 6px
    notice: 8px
    response: 10px
spacing:
  space-1: 1px
  space-2: 2px
  space-3: 3px
  space-4: 4px
  space-5: 5px
  space-6: 6px
  space-7: 7px
  space-8: 8px
  space-9: 9px
  space-10: 10px
  space-11: 11px
  space-12: 12px
  space-13: 13px
  space-14: 14px
  space-16: 16px
  space-18: 18px
  space-20: 20px
  space-22: 22px
  space-24: 24px
  space-26: 26px
  space-28: 28px
  space-32: 32px
  space-38: 38px
  space-40: 40px
  space-42: 42px
  space-52: 52px
  space-56: 56px
  size:
    sidebar-width: 300px
    sidebar-min-width: 240px
    header-height: 52px
    address-bar-height: 46px
    viewer-footer-min-height: 52px
    viewer-bar-min-height: 52px
    viewer-bar-max-width: 520px
    conversation-max-width: 888px
    composer-max-width-new: 680px
    composer-row-min-height: 54px
    preview-small-width: 280px
    preview-small-height: 168px
    preview-large-width: 520px
    preview-large-height: 320px
    recorded-page-width: 640px
    control-sm: 32px
    control-md: 36px
    control-lg: 38px
    row-steps: 40px
    step-marker: 24px
    citation: 22px
    breakpoint-stack: 900px
    breakpoint-timeline: 700px
    replay-button-min-width: 130px
    search-width: 600px
  border-width:
    hairline: 1px
    emphasis: 1.5px
    focus: 2px
    page-tab: 2px
motion:
  tooltip:
    duration: 120ms
    delay: 0ms
    timingFunction: ease
  greeting:
    duration: 160ms
    delay: 0ms
    timingFunction: ease
  fade-in:
    duration: 220ms
    delay: 0ms
    timingFunction: ease-out
  fold:
    duration: 300ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0.7, 0.2, 1)
  message-rise:
    duration: 300ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0.7, 0.2, 1)
  panel:
    duration: 420ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0.7, 0.2, 1)
  message-reveal:
    duration: 450ms
    delay: 0ms
    timingFunction: linear
  load-bar:
    duration: 500ms
    delay: 0ms
    timingFunction: ease-out
  cursor:
    duration: 400ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0.7, 0.2, 1)
  agent-read:
    duration: 600ms
    delay: 0ms
    timingFunction: ease-out
  agent-click:
    duration: 450ms
    delay: 0ms
    timingFunction: ease-out
  spinner:
    duration: 900ms
    delay: 0ms
    timingFunction: linear
  skeleton-pulse:
    duration: 1100ms
    delay: 0ms
    timingFunction: ease-in-out
components:
  sidebar-item:
    textColor: "{colors.text.secondary}"
    typography: "{typography.body}"
    rounded: "{rounded.sidebar-item}"
    height: "{spacing.size.control-lg}"
  sidebar-item-hover:
    backgroundColor: "{colors.surface.muted}"
  sidebar-item-current:
    backgroundColor: "{colors.surface.current}"
    textColor: "{colors.text.default}"
  sidebar:
    backgroundColor: "{colors.surface.subtle}"
    width: "{spacing.size.sidebar-width}"
  chat-header:
    backgroundColor: "{colors.surface.default}"
    textColor: "{colors.text.default}"
    typography: "{typography.title}"
    height: "{spacing.size.header-height}"
  icon-button-32:
    rounded: "{rounded.control}"
    size: "{spacing.size.control-sm}"
  icon-button-32-round:
    rounded: "{rounded.full}"
    size: "{spacing.size.control-sm}"
  icon-button-36:
    rounded: "{rounded.control}"
    size: "{spacing.size.control-md}"
  icon-button-38:
    textColor: "{colors.text.secondary}"
    rounded: "{rounded.full}"
    size: "{spacing.size.control-lg}"
  icon-button-hover:
    backgroundColor: "{colors.surface.muted}"
  composer:
    backgroundColor: "{colors.surface.default}"
    textColor: "{colors.text.default}"
    typography: "{typography.body}"
    rounded: "{rounded.composer}"
    width: "{spacing.size.conversation-max-width}"
  composer-new-chat:
    width: "{spacing.size.composer-max-width-new}"
  composer-placeholder:
    textColor: "{colors.text.placeholder}"
    typography: "{typography.body}"
  composer-action:
    backgroundColor: "{colors.action.primary}"
    textColor: "{colors.text.on-fill}"
    rounded: "{rounded.full}"
    size: "{spacing.size.control-lg}"
  file-card:
    backgroundColor: "{colors.surface.muted}"
    textColor: "{colors.text.default}"
    typography: "{typography.caption-strong}"
    rounded: "{rounded.card}"
    width: 260px
  file-card-size:
    backgroundColor: "{colors.surface.muted}"
    textColor: "{colors.text.muted}"
    typography: "{typography.micro}"
  file-card-icon:
    backgroundColor: "{colors.surface.default}"
    textColor: "{colors.text.secondary}"
    rounded: "{rounded.control}"
    size: "{spacing.space-38}"
  search-dialog:
    backgroundColor: "{colors.surface.default}"
    textColor: "{colors.text.default}"
    typography: "{typography.body}"
    rounded: "{rounded.dialog}"
    width: "{spacing.size.search-width}"
  search-row:
    textColor: "{colors.text.default}"
    typography: "{typography.ui}"
    rounded: "{rounded.sidebar-item}"
    height: 44px
  search-row-active:
    backgroundColor: "{colors.surface.muted}"
  search-label:
    textColor: "{colors.text.muted}"
    typography: "{typography.caption}"
  search-key:
    backgroundColor: "{colors.surface.default}"
    textColor: "{colors.text.muted}"
    typography: "{typography.micro}"
    rounded: "{rounded.xs}"
  reply-reference:
    backgroundColor: "{colors.surface.muted}"
    textColor: "{colors.text.secondary}"
    typography: "{typography.caption}"
    rounded: "{rounded.round-control}"
  greeting:
    textColor: "{colors.text.default}"
    typography: "{typography.greeting}"
  user-message:
    backgroundColor: "{colors.surface.selected}"
    textColor: "{colors.text.on-user-message}"
    typography: "{typography.body}"
    rounded: "{rounded.message}"
  user-message-quote:
    backgroundColor: "{colors.surface.selected}"
    textColor: "{colors.text.quote}"
    typography: "{typography.caption-quote}"
  assistant-message:
    textColor: "{colors.text.default}"
    typography: "{typography.assistant-message}"
  citation:
    backgroundColor: "{colors.surface.selected}"
    textColor: "{colors.text.link}"
    typography: "{typography.citation}"
    rounded: "{rounded.badge}"
    size: "{spacing.size.citation}"
  thinking-status:
    textColor: "{colors.text.muted}"
    typography: "{typography.body}"
    height: "{spacing.size.control-lg}"
  system-note:
    textColor: "{colors.text.muted}"
    typography: "{typography.ui}"
  tooltip:
    backgroundColor: "{colors.surface.inverse}"
    textColor: "{colors.text.on-fill}"
    typography: "{typography.micro}"
    rounded: "{rounded.tooltip}"
  text-button:
    textColor: "{colors.text.link}"
    typography: "{typography.caption-strong}"
  disclosure-trigger:
    textColor: "{colors.text.muted}"
    typography: "{typography.body}"
    rounded: "{rounded.panel}"
    height: "{spacing.size.control-lg}"
  disclosure-trigger-hover:
    textColor: "{colors.text.default}"
  disclosure-failed-count:
    textColor: "{colors.text.error}"
    typography: "{typography.title}"
  activity-trace:
    rounded: "{rounded.run-card}"
  trace-row:
    textColor: "{colors.text.secondary}"
    typography: "{typography.ui}"
    height: "{spacing.size.control-lg}"
  trace-row-active:
    textColor: "{colors.text.default}"
    typography: "{typography.ui-strong}"
  trace-row-hover:
    textColor: "{colors.text.default}"
  trace-row-open:
    textColor: "{colors.text.default}"
  trace-row-number:
    textColor: "{colors.text.muted}"
    typography: "{typography.caption}"
  detail-panel:
    backgroundColor: "{colors.surface.muted}"
    textColor: "{colors.text.default}"
    typography: "{typography.caption}"
    rounded: "{rounded.panel}"
  detail-label:
    backgroundColor: "{colors.surface.muted}"
    textColor: "{colors.text.muted}"
    typography: "{typography.caption}"
  preview-card:
    rounded: "{rounded.card}"
    width: "{spacing.size.preview-small-width}"
  preview-card-large:
    rounded: "{rounded.card}"
    width: "{spacing.size.preview-large-width}"
  preview-skeleton-title:
    backgroundColor: "{colors.misc.skeleton-title}"
    rounded: "{rounded.skeleton}"
  preview-skeleton-line:
    backgroundColor: "{colors.misc.skeleton-line}"
    rounded: "{rounded.skeleton}"
  side-panel:
    backgroundColor: "{colors.surface.default}"
  side-panel-tab:
    backgroundColor: "{colors.surface.muted}"
    textColor: "{colors.text.default}"
    typography: "{typography.caption}"
    rounded: "{rounded.control}"
  side-panel-address:
    backgroundColor: "{colors.surface.default}"
    textColor: "{colors.text.muted}"
    typography: "{typography.caption}"
    rounded: "{rounded.address}"
  run-card:
    backgroundColor: "{colors.surface.default}"
    rounded: "{rounded.run-card}"
  tab:
    textColor: "{colors.text.muted}"
    typography: "{typography.ui-strong}"
  tab-selected:
    textColor: "{colors.text.default}"
    typography: "{typography.ui-strong}"
  tab-count:
    textColor: "{colors.text.muted}"
    typography: "{typography.micro}"
  timeline-step:
    textColor: "{colors.text.muted}"
    typography: "{typography.ui-strong}"
    rounded: "{rounded.card}"
  timeline-step-hover:
    textColor: "{colors.text.default}"
  timeline-step-selected:
    backgroundColor: "{colors.surface.selected}"
    textColor: "{colors.text.default}"
  timeline-step-detail:
    backgroundColor: "{colors.surface.selected}"
    textColor: "{colors.text.detail}"
    typography: "{typography.caption}"
  step-marker-captured:
    backgroundColor: "{colors.surface.default}"
    textColor: "{colors.status.captured}"
    typography: "{typography.micro-strong}"
    rounded: "{rounded.full}"
    size: "{spacing.size.step-marker}"
  step-marker-captured-selected:
    backgroundColor: "{colors.status.captured}"
    textColor: "{colors.text.on-fill}"
  step-marker-failed:
    backgroundColor: "{colors.surface.default}"
    textColor: "{colors.status.failed}"
    typography: "{typography.micro-strong}"
    rounded: "{rounded.full}"
    size: "{spacing.size.step-marker}"
  step-marker-failed-selected:
    backgroundColor: "{colors.status.failed}"
    textColor: "{colors.text.on-fill}"
  failed-label:
    textColor: "{colors.text.error}"
    typography: "{typography.caption-strong}"
  page-viewer:
    backgroundColor: "{colors.surface.default}"
    rounded: "{rounded.card}"
  page-viewer-header:
    backgroundColor: "{colors.surface.subtle}"
    textColor: "{colors.text.muted}"
    typography: "{typography.caption}"
    height: "{spacing.size.address-bar-height}"
  page-viewer-note:
    backgroundColor: "{colors.surface.subtle}"
    textColor: "{colors.text.secondary}"
    typography: "{typography.caption}"
    height: "{spacing.size.viewer-footer-min-height}"
  viewer-label:
    textColor: "{colors.text.muted}"
    typography: "{typography.caption}"
  viewer-bar:
    backgroundColor: "{colors.surface.default}"
    textColor: "{colors.text.muted}"
    typography: "{typography.caption-status}"
    rounded: "{rounded.viewer-bar}"
    width: "{spacing.size.viewer-bar-max-width}"
    height: "{spacing.size.viewer-bar-min-height}"
  reset-button:
    backgroundColor: "{colors.surface.inverse}"
    textColor: "{colors.text.on-fill}"
    typography: "{typography.caption-strong}"
    rounded: "{rounded.control}"
    height: "{spacing.size.control-md}"
  replay-button:
    textColor: "{colors.text.default}"
    typography: "{typography.caption-strong}"
    rounded: "{rounded.control}"
    width: "{spacing.size.replay-button-min-width}"
    height: "{spacing.size.control-md}"
  replay-button-hover:
    backgroundColor: "{colors.surface.muted}"
  replay-tick-played:
    backgroundColor: "{colors.status.progress}"
    rounded: "{rounded.tick}"
  replay-tick-unplayed:
    backgroundColor: "{colors.status.track}"
    rounded: "{rounded.tick}"
  in-page-notice:
    backgroundColor: "{colors.surface.muted}"
    textColor: "{colors.text.default}"
    rounded: "{rounded.recorded.notice}"
  recorded-response:
    backgroundColor: "{colors.surface.muted}"
    textColor: "{colors.text.default}"
    typography: "{typography.mono}"
    rounded: "{rounded.recorded.response}"
---

# HANSEL

The visual source of truth is the [Figma design system](https://www.figma.com/design/9JyD5Kcff7ySrjIiahuAXV). This file summarizes it for people and coding agents.

- `@design-system/tokens.json` has every token, including the colors of the depicted websites.
- `@design-system/COMPONENTS.md` has the structure, variants and states of each component.
- `@design-system/INTERACTIONS.md` has the behavior, motion, keyboard and accessibility rules.

## Overview

HANSEL is a chat with an agent that uses a browser. A person asks for eight papers to be saved to Drive, watches the run, then inspects what the agent saw and what failed.

The interface is quiet and mostly neutral: white surfaces, thin cool-gray borders, near-black text, and one blue for actions and progress. Color appears where it carries meaning. Green marks a captured step, red marks a failure, and pale blue marks what is selected or cited.

Three kinds of page must stay easy to tell apart:

- **Agent’s view** is what the agent saw. Solid frame, plain label.
- **Recorded result** is a response with no captured page. Solid frame, plain label.
- **Your exploration** is a page the person has changed. The bar under the page names it, says the recorded run is unchanged and offers a dark Reset button. In the card, the frame is dashed too.

The recorded websites have their own look, with serif type and dark green or other journal colors. That styling is content, not product design.

There is one theme, light.

## Colors

`palette` holds the raw colors. Every other group is a role that points to one of them. Use the roles, not the palette.

- **Primary (#2459C4)** fills Send, once there is text, and Stop. The same blue colors text buttons, citation numbers, focus outlines, the spinner and replay progress.
- **Text** has four working grays: default #17191C, secondary #45494F, detail #3B4048 and muted #5F646B. What is open, active or selected is near-black. Settled rows, sidebar items and unselected steps are gray. Detail is only for the body of a selected timeline step. Placeholder #757575 is only for the empty composer.
- **Surfaces** are white, subtle #F7F8F9 for the sidebar and the bars above and below a page, muted #F3F4F6 for hover and detail panels, and current #E8EAED for the current chat. Search dims the app behind it with 32% near-black.
- **Selected (#E9F1FE)** is behind user messages, citations, the selected timeline step and highlighted evidence.
- **Borders** are light. Row #ECEEF1 separates list rows. Divider #E6E8EB separates sections and outlines cards. Frame #D9DDE2 outlines the page viewer. The composer uses the same gray through its own role, `border.composer`.
- **Strong control border (#858A92)** is for a control that nothing else identifies. No component uses it now.
- **Status** is captured #1B7A43 and failed #B92C25. A failure always includes the word "Failed" or "failed attempt".
- **Evidence highlight (#3B76E8)** rings what the agent read. It is a different blue from the focus outline. It also rings what the agent clicks, and tints the words it is reading.
- **Agent cursor (#2459C4)** and its bubble are blue, so they stand out from page text and from the person's own black pointer.

The composer outline has 1.36:1 contrast on white. The placeholder, Attach and Send must therefore be enough to show where the input is.

## Typography

Geist sets the product interface. Geist Mono sets raw server responses. Source Serif 4 appears only on depicted publisher pages.

Product text uses weights 400 and 500. Weight 600 appears only on recorded pages. Letter spacing is always 0.

- The new-chat greeting is 26px.
- Assistant messages are 15px with a line height of 1.6.
- User messages, the composer, the sidebar, titles, search and interface rows are 14px. Weight 500 marks a title or the active item.
- Details, captions, notes and text buttons are 13px.
- Counts, step markers, citations, tooltips, file sizes and search keys are 12px.

Recorded pages scale their text from a base of 15px.

## Layout

The app fills the window, with a minimum height of 560px. From left to right it has a sidebar, a flexible main column, and a side panel that opens to 48% of the window. It shows the live browser during a run and the run card’s page afterwards.

- The sidebar is 21% of the window, between 240px and 300px.
- The chat header and the side panel header are both 52px tall, so they line up.
- The conversation scrolls between the chat header and the composer, which both stay in place.
- The composer is centered, up to 888px wide in a chat and 680px on a new chat.
- Traces, the preview and the run card sit inside the composer: 14px from each edge, less in narrow windows. Text sits 10px further in, up to 840px wide.
- The composer is one row until there are files or a second line of text. Then the text takes the full width and the buttons move below it.
- User messages align right, up to 78% of the conversation width. Everything else aligns left.
- A disclosure trigger is as wide as its label, which lines up with the prose. Opening it moves content down, never sideways.
- An answer starts 38px below the message, and the next message 56px below the last answer.
- The run card grows to fit its tab. The response and its actions follow 18px below it, and nothing overlaps.
- The run card shows the timeline (`flex: 1 1 190px`) beside the page viewer (`flex: 5 1 480px`). They stack when the card is too narrow for both. With the side panel open, the page is there and the card keeps the steps.
- The recorded page area is `clamp(380px, 100vh - 608px, 560px)` tall.
- At 900px and below, the sidebar is hidden and the side panel moves above the chat, at 48% of the height. At 700px and below, the timeline is at most 260px tall and scrolls.

`space-*` tokens are named by pixel value. The most common gap is 8px. Fixed sizes are under `spacing.size` and line widths under `spacing.border-width`.

## Elevation & Depth

The interface is flat. Borders and pale fills separate regions.

- Three things have an elevation shadow: the composer and the bar under a recorded page, `0 2px 10px rgba(23, 25, 28, 0.05)`, and the search dialog, `0 24px 64px rgba(23, 25, 28, 0.22)`.
- Evidence highlights are drawn as shadows but do not suggest height. Buttons get a 3px white gap and a 3px blue ring. Rows and counts get a tight 2px ring.

## Shapes

Corners use one scale: 4, 8, 12, 16 and 20px, plus fully round. Components use a role that points to a step.

- **8px**: icon buttons, replay button, browser tab, Reset button, citation, tooltip, file icon tile.
- **12px**: sidebar items, search rows, file cards, disclosure triggers, detail panels, preview card, timeline step, page viewer, browser address field.
- **16px**: user message, activity trace, run card and the bar under a page.
- **20px**: composer and search dialog.
- **Fully round**: Attach, Send, Stop, Remove reference, Remove file, reply reference, step markers and replay ticks.
- **4px**: skeleton bars and search keys.

Corners inside recorded pages have their own values, under `rounded.recorded`, and do not follow this scale.

Borders are 1px for structure and 1.5px for emphasis: the active tab, viewer frame, step marker and timeline connector. A dashed line means one of two things. On the timeline, steps were skipped. On the viewer frame, the person changed the page.

Icons come from Lucide: line drawings with rounded ends, in the current text color. Icons are 16px or 14px with a 1.25px stroke, or 12px with a 1.5px stroke. Play, pause and stop are solid.

## Motion & Micro-interaction

One curve, `cubic-bezier(0.3, 0.7, 0.2, 1)`, handles things that move or resize. Fades use `ease-out` or `ease`. Steady progress uses `linear`.

- Tooltips and the search dialog fade in 120ms and new content in 220ms.
- Disclosures take 300ms. The panel, composer and preview all resize in 420ms, so they move together.
- The assistant message is revealed from left to right in 450ms.
- The spinner and the opening skeleton repeat until the state changes.
- Disclosure arrows turn instantly. Hover fills do not animate.

With `prefers-reduced-motion: reduce`, turn off every animation and transition. Timed steps still run at the same pace.

## Voice & Content Strategy

- **Capitalization:** sentence case, as in "New chat" and "Replay actions". The tab names "Failed Attempts" and "All Steps" are the exceptions.
- **Point of view:** the agent speaks in the first person ("I saved seven papers to Drive."). The interface describes the agent in the third person ("What the agent tried").
- **Tense:** present while running ("Saving papers to Drive"), past once finished ("Saved papers to Drive").
- **Failures:** say what happened and what is missing. "The PDF request was refused." "No page was captured after this request."
- **Limits:** state them plainly. "Downloads are off in this viewer."
- **Replay button:** "Replay actions" before playback and on the last action, "Pause" while playing, "Resume" when stopped partway.

## Components

The front matter covers fill, text color, type, corner and size. It cannot express borders, uneven padding or every state, so read `@design-system/COMPONENTS.md` before building one.

- **Composer.** One rounded field with Attach, a paperclip, on the left and a round blue action on the right. Send becomes Stop while the agent works. A reply reference and file cards sit inside the field, above the input.
- **File cards.** An icon, the name, and the type and size. They show in the composer and above the sent message.
- **Search.** A centered dialog over the dimmed app. The row that Enter opens is gray, and the match is semibold.
- **Messages.** The user has a pale blue bubble. The assistant has no container.
- **Activity.** While the agent works, a disclosure labelled "Using browser" sits above a small live preview. After the run it reads "Visited 12 pages, 1 failed attempt".
- **Run card.** Tabs for Evidence, Failed Attempts and All Steps. The first two pair a timeline with a page viewer. The third is a list of actions that open to show their results.
- **Trace rows.** The activity trace and All Steps share one row: the action, then its arrow. Results stay in the details.
- **Viewer bar.** One card under the page holds the replay controls, or "Your exploration" and Reset. Its size never changes. The replay button is always at least 130px wide, so Previous, Next, the ticks and the status text never move when its label changes.
- **Citations.** Numbered pale blue squares after a claim. Each opens the step that supports it.

Hover is a muted gray fill. Disclosures, trace rows and unselected steps darken their text instead. Focus is a 2px blue outline, 2px away from the control. The composer and search inputs have no outline. Their text cursor shows the focus.

## Do's and Don'ts

- Do keep recorded pages visually distinct from pages the person has changed.
- Do write "Failed" beside anything colored as a failure.
- Do say when a page was not captured, rather than showing a substitute.
- Do keep solid blue buttons for Send and Stop. Send is gray until there is text.
- Do use role tokens. Change a role's target, not the value inside a component.
- Do keep the whole focus outline visible. Containers must not cut it off.
- Don't use publisher colors or Source Serif 4 in the product interface.
- Don't rely on the composer outline alone to show the input.
- Don't add shadows to cards or panels.
- Don't open the activity trace or the run card automatically. The person opens them.
