---
name: ui
description: How screens and UI copy are designed in the owner's web apps (Nuxt or plain Vue) — layout, components and icons explain, text is the last resort; layouts fit their space, look balanced and break well in every language. Use before designing or changing a page or component, before adding strings to i18n/locales, when reviewing a screen, and when longCopy() fails.
---

# Screens that explain themselves

The apps are for ordinary users, who look rather than read. A screen should make sense from its
headings, labels and layout alone; a hint is the exception, not the default.

## 1. Show it without words

Try these first, in order:

1. **Layout**: group related things, order them by use, and let a heading name the group.
2. **Components and states**: a chip or badge for a status or count, an empty state (an icon, one
   line, and the action that fills the space), a disabled control, a progress bar, a preview of
   the result, a confirmation on the destructive action.
3. **Icons**: the app's own icon component (`AppIcon` in the Nuxt apps, which use no icon
   library); draw a new one there when none fits. A universal action (search, close, edit, delete) can be icon-only with an `aria-label`; others get
   an icon and a short label.
4. **Details on demand**: rules and edge cases go behind a disclosure the user opens, not on the
   screen by default.

### Form controls

Native controls (`checkbox`, `radio`, `select`, `date`) keep the browser's behaviour, but not its
default look, which differs per browser and ignores the app's tokens. Style them from the app's
colour and radius tokens, or wrap them in an app component, keeping the native `<input>` inside so
labels, the keyboard and forms still work:

- **Tasks** (to-dos, plan or checklist items): a round check (`appearance-none rounded-full` and an
  SVG check mark shown on `:checked`), the way task apps draw them; done items get a muted check
  so open ones stand out.
- **Multi-select** (filters, tags, areas): square checkboxes, which say "pick several".
- **One of several**: radios or a segmented control.

Use the simplest component that carries the meaning. Don't add a component, animation or
illustration only to avoid a word: a plain label is fine.

### Fewer boxes

A border around every item makes a page look crowded. Separate items in a list with space or a
hairline between rows, and keep a box (a card) for a group. A card that sits on a plain background
can drop its border and keep its padding. Fold what is rarely needed (a form for adding something,
a list of things that are all fine) behind a disclosure that shows its count.

## 2. Fit the space

- A component that opens in more than one place (a page, a side pane, a half-width card) sets its
  columns by its own width: `@container` on it and `@lg:` / `@2xl:` on its grids, not the
  viewport's `sm:` / `lg:`, which give a half-width card the full-width layout.
- Text in a column of fixed width (a date, an amount, a short label) can outgrow it in another
  language, a larger font or a two-digit day, and CJK text breaks between any two characters. Give
  the column `min-w-*` and `whitespace-nowrap` rather than `w-*`.
- Padding grows with the corner. A box of text keeps at least its radius inside (a 14px corner,
  14px of padding), a pill's sides at least half its height, and a card nested in another is less
  round than its parent. When a radius goes up, the padding goes up with it, or the text crowds
  the curve. A single-line control (a field, a button) is the exception: its height carries it.
- One left edge per card: its heading, its content and their marks (a timeline's dots, bullets,
  flags) start on the same line, never left of the heading. A title above or beside cards lines up
  with their content, not their edges (see 3).
- A grid column that holds truncated one-line text (a title, a reply) is `minmax(0, 1fr)` and its
  children `min-w-0`, or the text's full width widens the page on a phone. A form field is the
  opposite: in a flex row it keeps a minimum width (about 64px or more) and the row wraps, instead
  of shrinking to its arrow.
- A number field fits its longest real value: a sign, a thousands separator, the decimals (-135.25).
- A row of choices or tabs ends evenly: two or three equal columns, not one option alone on a
  second row. In a tab bar shared equally, a label that does not fit widens its own tab rather
  than breaking onto two lines, and a sliding highlight follows the measured tab.
- Something a phone cannot use (desktop-only setup steps) is hidden there, with one line saying
  where to do it; what the phone can still do (delete a lost device's token) stays.
- A page that becomes one long column on a phone gets a sticky row of links to its sections
  (`scroll-margin` on the sections so the row does not cover their headings).
- Before showing a change (the preview or the PR), look at the screen at phone width (360px) and
  in every place it opens, in every locale, with its longest real value (`2026年11月15日`, a long
  name, a large amount). An e2e spec at phone width keeps it so (in apps on nuxt-harness,
  `layoutOverflow(page)` finds controls sticking out of their card; check the page's own width
  too); none of it sees text that wraps badly, so look.

## 3. Look balanced, not only equal in numbers

Equal measurements can look unequal. Correct what the eye sees, and put the correction in the
component or a token, so every use gets it, not one screen.

- **A round corner pulls the edge back.** Beside a row of rounded cards their outer edge is only
  where the straight part is; above and below it the corners curve away. A page or pane title at
  the cards' outer edge therefore looks as if it sticks out: line it up with the cards' content
  (their padding), in the page and in every pane they open in.
- **Things inside a rounded box follow its corner.** An accent bar or row highlight at a card's edge
  is inset past the radius, not clipped by it. An overlay covering a card (a drop target, a
  selection) takes the card's radius: a smaller one shows the card behind its corners. A ring
  outside a box takes the box's radius plus the gap; a box inside another, the outer radius minus
  the gap. On a screen with round corners of its own, full-screen rings and edges follow them.
- **A scrolling area inside a rounded card scrolls inside it**, with vertical padding that keeps
  the scroll bar clear of the corners; a card that scrolls on its own edge gets square corners
  from the bar.
- **Icons by how big they look, not by their box.** At the same box size, a circle, a thin outline
  or a light or pale colour looks smaller than a square, a filled shape or a dark colour. Compare
  icons side by side at their real size, in light and dark, and scale up the one that looks small
  (usually a few percent), stored with the icon (a per-icon scale in the icon component), not on
  each use. An icon beside text centres on the text, not on the line box; a play triangle sits a
  little toward its point.
- **Fade an icon as one.** Set the opacity on the whole icon, not a translucent colour on each
  stroke, which doubles where strokes cross.
- **Centre by the content**: text, buttons and a picture centred in a panel centre on what they
  show, and a group centres as a group.

## 4. Every language

A screen that fits in one language can break in another: CJK text breaks between any two
characters, Japanese and German labels run longer, and a font chosen for one language draws
another's characters in the wrong shape.

- Look at each page at phone width in every locale, the longest first (often Japanese or English
  for tabs and buttons), not only in the default one. An e2e at phone width that loops over the
  locales keeps it so.
- **Headings break between words or phrases.** No line ends with a lone word or one or two CJK
  characters, and nothing splits a number from what it counts (178 件, 2025 年) or a term the app
  uses as one word. Headings get `text-wrap: balance`, set once in the base CSS, so two lines come
  out even. In zh-TW, ja and ko headings, `word-break: keep-all` (Tailwind `break-keep`) breaks
  only at spaces and punctuation: write the heading with a space or punctuation where it may
  break, or shorten it. Korean body text also wraps between words with `keep-all`.
- **Short labels never wrap**: a button, a tab, a chip, a link in a row (`whitespace-nowrap`), so a
  two-character button such as 打包 never splits into 打 / 包. When it does not fit, change the
  layout or the word, not the break.
- Fix one language's break in that language's message or with a `:lang()` rule, never with a
  `<br>` or a non-breaking space in shared markup: a break placed for zh-TW lands in the wrong
  place in English.
- **Fonts per language**: a font stack per `<html lang>` (`:lang(zh-TW)`, `:lang(ja)`, …). A
  Japanese-first stack draws Chinese with Japanese glyph shapes and punctuation; a zh-TW stack
  centres ，。 as Taiwan does. Japanese names inside another language's page get `lang="ja"`.
- A message that is the same as English in another locale is usually untranslated, unless it is a
  proper noun or a symbol.

## 5. Focus, motion and keeping one's place

- **Focus rings for the keyboard only** (`:focus-visible`), in the app's accent from one base rule
  (zero specificity, so a control's own ring still wins), never the browser's blue. A ring inside a
  scrolling track (a segmented control) is drawn inside the segment, where the track cannot cut it.
- **Native parts match the theme**: `color-scheme` on `:root` follows light and dark, so scroll
  bars, pickers and native controls are dark in dark mode. `scrollbar-gutter: stable` keeps the
  page from shifting sideways when a scroll bar appears.
- **Nothing opens on its own.** A menu or combobox opens on a click, Tab or typing, not because a
  form put the cursor in it.
- **Keep the user's place when the layout changes.** Opening or closing a side pane changes the
  columns: the item the user was looking at stays where it was on screen, and a closing pane fades
  out where it was, at its own width, rather than flowing over the list.
- **Leaving animates too**: a dialog fades out as it closes (keep the component mounted and pass
  `open`; Vue skips the leave transition when the component itself is removed). A segmented
  control's highlight slides to the new choice. All of it ends at once with reduced motion.
- **Tooltips do not cover what they explain**: they open away from nearby parts (downwards near
  something above), and only the tooltip is raised, not what it belongs to.
- **Keyboard shortcuts show as key caps**, grouped by what they do, with an accessible name, and are
  hidden on touch screens.

## 6. Text

### Secondary text

Secondary text is the smaller, muted line beside something that already has a name: a description
under a page or section heading, a helper line under a field or a toggle, a caption under a chart
or a card. Cut it first: the heading, the label and the layout around it usually say the same.

- A heading names the group, and the controls under it, in the order they are used, show what to
  do. Don't add a line that restates either.
- When a heading and the button under it say the same, keep one. Drop a lead-in ending in a colon.
- What a field takes (a format, a currency, a unit) goes in its label, a unit beside it or an
  example in the placeholder, not in a helper line.

### Does it need to be there at all?

Ask this before shortening any hint: would a user without it make a mistake or be unable to act?
If not, delete it. A short hint that need not exist is still noise. Usually not needed:

- How standard gestures work: drag, scroll or pinch to move or zoom, click a marker or a box, drag
  to reorder.
- What a chart's labels, legend or tooltip already show.
- How a tool works when its preview or result shows it (a list of changes, a live preview, a count
  of skipped items).
- What a button's own label says, e.g. "empty clears it" next to a button that says "Clear 3 items".
- How a number is calculated, and which filters it ignores.
- What users already know, and how the app works inside.

Usually needed, in one short line:

- A side effect on data the user is not looking at (other items of the same model change too).
- Who can see what (privacy).
- What cannot be undone or changed later.
- What a filter or scope with an ambiguous name includes.
- A data source its licence requires to be named, and a note an ADR asks for.

### Length and wording

- At most one hint per section, one line, 40 characters at most in the default language. In apps
  on `@driftkingtw/nuxt-harness`, `longCopy()` from its `vitest` entry enforces the length.
- Write in the terms apps use, the way a settings screen or a permission dialog says it, not the
  way people talk: in zh-TW 唯讀 rather than 不能修改, 啟用 rather than 打開…的開關, 僅限區域網路
  rather than 只有區域網路連得到, 僅顯示一次 rather than 只會顯示這一次，請現在複製; in English
  "Read-only", "Enable", "Shown only once". A conversational voice is the exception: words the
  user would say themselves (an example question to an AI), or an app whose `AGENTS.md` says it
  speaks that way. `conversationalCopy()` catches the sentence-final particles (嗎, 吧, 了？);
  wording such as 不能修改 still needs a read.
- Reuse the app's terms and shared strings (search the locale files for how the app already says
  it).
- List what is supported, not what is not.
- One name per action: two controls on one screen never share a label (a settings tab and the
  action button both called Export), and actions that share an icon get labels that tell them
  apart (Export design, Download STL).
- No filler. In English, no "please", "successfully", "click here", "simply" or "easily": "Saved",
  "Enter a name", a link on what it opens. In zh-TW, no 成功 on a result the screen already shows
  (已儲存, not 儲存成功！), no exclamation marks, and 請 only where an action is required.
  `fillerCopy()` catches the English words.

### Errors and confirmations

- An error says what happened and what to do next, in one line: 無法連線到伺服器，請稍後再試;
  "Can't reach the server. Try again later." Say 抱歉 / "Sorry" only when the app itself failed,
  never for the user's input. Prefer 無法… to …失敗, and don't blame the user (不正確 rather than
  你輸入錯了).
- A confirmation names what is lost, not only the action: 刪除後照片與付款紀錄一併移除，無法復原
  under 確定刪除？, not 確定要刪除嗎？ alone. A button says the action (刪除), not 確定 or OK.

### Ellipsis (…)

- Use … for something in progress (載入中…, 上傳中 3/10…) and for a list that goes on (a
  placeholder such as 搜尋車名、型號、品牌…).
- Not on buttons. A button that opens another step before anything happens says what that step
  is (選擇合併對象, 比對合併), and the button that does it says the action (合併). The desktop
  convention of "Merge…" reads as cut-off text on the web. `ellipsisCopy()` catches it in zh-TW.
