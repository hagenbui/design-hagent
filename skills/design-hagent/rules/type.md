# Type and text rules

Part of the design-hagent skill. These are the general rules, the same for every app. They were the base file's RULES and PATTERNS blocks until skill 4.0 and keep their numbers, so "base 4.6" in older text means 4.6 here. An app's own rules are in its file and win over these where they differ; the designer's chat wins over both.

Read before you add or change text on a screen or in a part.

## 7 COLOR & TYPE USAGE

### 7.1 TYPE SOURCE

Typeface is defined per project file (tier 2), never as a mode in this base file. This file defines the type system only: style names, size, line height, tracking, weight roles, pairings. Its Inter is a placeholder.

### 7.7 TEXT COLOR ROLES

primary line = fg-primary. Secondary line in any pairing (subtitle, description, label above a value) = fg-secondary. fg-tertiary ONLY for very subtle text: tips, sub captions, placeholders.

### 7.8

Use only styles that exist in this file. Do not create Title medium, Label regular or Text medium; they are intentionally not part of this base.

### 7.9 TYPE ROLES

(pick group by how the text is read; aligned with Material 3 roles):

- Title = screen-level and standalone headings only: screen header, dialog title, empty state, hero/feature card title, big emphasized value.
- Label = single-line UI text, scanned not read: section heading, ordinary card title, buttons, tabs, chips, badges, toolbar title, list item title + meta, field label, input value, menu item, caption.
- Text = reading content that can wrap: descriptions, dialog body, empty state body, result content, onboarding copy. Text semibold only for emphasis inside a paragraph.

### 7.10 PAIR BY ROLE

Title + Text (standalone heading over content) | Label + Label (UI item with meta; secondary = Medium + fg-secondary) | Label + Text (single-line section/card heading over a subtitle that may wrap, max 2 lines). Never Text over Title or Label. Aligned with Apple HIG (Headline + Subheadline) and Material 3 (Title Medium list headers).

### 7.11 PAIRING TABLE

(gap per 4.1):

- Screen header: Title/title-sm-semibold + Text/text-lg-regular, text-gap
- Section heading: Label/label-lg-semibold + Text/text-sm-regular, text-gap
- Card title: ordinary card Label/label-lg-semibold; hero/feature card Title/title-xsm-semibold
- Dialog: Title/title-xsm-semibold + Text/text-md-regular, text-gap-loose
- Info row: label Label/label-md-medium (fg-secondary) above value Label/label-lg-semibold, text-gap
- List item: Label/label-lg-semibold + Label/label-sm-medium, text-gap-tight
- Button: Label/label-md-semibold (color per button emphasis)
- Toolbar title: Label/label-lg-semibold

### 7.12

No exceptions to role sizes (e.g. list item title stays label lg, not Title). New contexts: apply 7.9 + 7.10, then ask designer to add a table row.

### 7.13 SHOW, DON'T TELL (text level)

Explain a screen with pictures, icons, layout, state and gestures first. Text is the last resort: names, numbers, choices, action labels, errors and legal copy.

- Never: eyebrows or overlines, a subtitle that repeats the title, instruction captions ("Tap to ...", "Swipe to ..."), tips or hints on the screen, helper text under a field whose label already says it, a caption that repeats what an icon, progress bar or picture already shows.
- Optional text in parts (subtitle, helper, caption, supporting text) stays off unless the level allows it and there is real content for it.
- Before adding a text, name the icon, picture, state or gesture that could do its job. If one exists, use it instead.
- Levels. Each app sets one under Settings in its RULES block ("Text level"). With none set, Minimal applies.
  - Silent: no screen title when a picture, the selected tab or the header already names the screen. Only names, numbers, action labels, errors and legal copy. For child-facing and glanceable screens.
  - Minimal (default): one title per screen. A supporting line only for a fact no visual can show (a date, a price, a consequence). Button labels of 1 to 3 words.
  - Guided: a title and at most 2 lines of body. Only for screens where the user decides something with a consequence: onboarding pages (3.1), the permission blocked modal (6.18), paywall, destructive confirm, errors, empty states (6.5).
- A screen may go one level above the app level only if it is one of the Guided screen types, and never above Guided. Note the screen and its level in the app's RULES.
Why: users scan screens instead of reading them; every extra line slows them down, crowds the picture and has to be translated. Source: designer, 2026-11-24.

## Wrap apps and old files only

In a fork file every text style is already local, so these do not apply there, except 7.4: a missing style goes to the base first (references/fork.md).

### 7.2

In a project file, use only its local text styles; never base library text styles.

### 7.3

Local style names must match this file's style list exactly (format: Group/name-size-weight, e.g. Title/title-sm-semibold).

### 7.4

If a needed style is missing, add it to this base file first, then mirror it in the project file.

### 7.5

A new project copies this file's style list and binds it to its own local Typography variables (font-headline, font-plain, font-mono, weight names).

### 7.6

Legacy projects on an older base (the old source app) keep their own styles. Do not sync, rename or map them unless the designer asks.
