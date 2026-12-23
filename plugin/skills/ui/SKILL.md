---
name: ui
description: How screens and UI copy are designed in the owner's Nuxt apps — layout, components and icons explain, text is the last resort. Use before designing or changing a page or component, before adding strings to i18n/locales, and when longCopy() fails.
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
3. **Icons**: the app's own `AppIcon` (no icon library); draw a new one there when none fits. A
   universal action (search, close, edit, delete) can be icon-only with an `aria-label`; others get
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
  flags) start on the same line, never left of the heading. Where cards sit inside another surface
  (a side pane), the surface's own title lines up with their content, not with their edges.
- Before showing a change (the preview or the PR), look at the screen at phone width (360px) and
  in every place it opens, with its longest real value (`2026年11月15日`, a long name, a large
  amount). An e2e spec at phone width keeps it so: `layoutOverflow(page)` finds a page that
  scrolls sideways and controls sticking out of their card; it can't see text that wraps badly.

## 3. Text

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

- At most one hint per section, one line, 40 characters at most in the default language.
  `longCopy()` from `@driftkingtw/nuxt-harness/vitest` enforces the length.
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
