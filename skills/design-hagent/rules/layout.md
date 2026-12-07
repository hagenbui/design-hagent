# Layout rules

Part of the design-hagent skill. These are the general rules, the same for every app. They were the base file's RULES and PATTERNS blocks until skill 4.0 and keep their numbers, so "base 4.6" in older text means 4.6 here. An app's own rules are in its file and win over these where they differ; the designer's chat wins over both.

Read before you draw or change a screen, a modal or the layout inside a part.

## Values

Use only tokens (collections Semantic, Dimension, Typography, Device) and text styles of the file you work in. No raw numbers except screen size. If a needed token is missing, ask the designer, do not invent one.

## 2 SCREEN SHELL

### 2.1

Design widths from Device: iOS 375 by 812, Android 360 by 800 (smallest target). Check every screen at 360.

### 2.2

Screen: padding 0, gap 0. Zones top to bottom: Status Bar > Header > Content > bottom bar (if any) > Nav. Zones are full width.

### 2.3

Screen height grows to fit content; never crop. Reference: page Design, "Home / Spacing test (iOS 375)" and "(Android 360)".

## 4 SPACING & PADDING

### 4.1 TEXT GAPS

(gap between lines of one text pair; bind to Spacing/Layout tokens, never raw):

- text-gap-tight (space-3xsm, 2): compact component, secondary line 14px or smaller (list item, compact row, chip caption).
- text-gap (space-2xsm, 4): secondary line is a SUBTITLE, one phrase or sentence qualifying the primary, max 2 lines (screen header description, card title + caption, info row label + value).
- text-gap-loose (space-xsm, 8): secondary line is BODY COPY, one or more full sentences the user reads, may run 3+ lines; or the pair is a standalone content block (dialog message, empty state, onboarding, result description).

### 4.2

Decision order: compact + secondary <=14px -> tight | subtitle <=2 lines -> text-gap | body copy or standalone block -> loose.

### 4.3

Edge: if a subtitle wraps past 2 lines in real content, it is body copy; switch to text-gap-loose, never stretch text-gap.

### 4.4

A text gap must always be smaller than the gap around its pair (stack-gap 8 / group-gap 12), so the pair reads as one unit.

### 4.5

Label + Label pairs use tight or text-gap only. Title + Text uses text-gap for a header subtitle, text-gap-loose for body. Label + Text uses text-gap.

### 4.6 LAYOUT LADDER

(outside to inside, each level tighter than the one around it: 32 > 16 > 12 > 8 > 4 > 2):

- Content: padding 0, gap 0, holds Sections. Sections stack directly, so 32 between sections (16 + 16).
- Section: padding 16 left/right (screen-padding-x), 16 top/bottom (section-padding-y). Children padding 0, FILL width.
- Section gap: with a heading = group-gap (12, heading to its container); without heading = section-gap (24).
- Container stack: ONLY when a heading section holds 2+ containers. Stack gap = section-gap (24). Never a wrapper around a single child.
- Container (card): padding card-padding (16), gap group-gap (12), radius radius-surface, fill bg-secondary. Card holding list items: padding space-xsm (8), so content edge stays at 16.
- Nested radius: an item inside a container uses the container radius minus the padding between them. In a radius-surface card with space-xsm padding (list items) use radius-inner-surface (16).
- Group / list rows: gap stack-gap (8). Text pairs per 4.1.

### 4.7 NO EXTRA LEVELS

every frame must change layout (padding, gap, direction, fill or radius). Remove wrappers that change nothing.

### 4.8 FULL-BLEED

elements that must reach the screen edge (ad banner, edge media, full-width divider) go directly in Content between sections, never inside a section.

### 4.9 NO CROPPING

no clipped containers, no hidden horizontal scroll. Items in 2 or more columns use a grid (4.13).

### 4.10 SECTION BREAKS

come from headings, not extra space (32 above a heading, group-gap 12 below). Only the first section in Content may have no heading; a later block without a heading joins the section above it.

### 4.11 TEXT ALIGNMENT

a section heading whose content sits in a container pads left/right with card-padding, so its text starts where the container content starts (text, or the leading element in list rows). Content not in a container: heading pads 0. Screen title in the Header stays at the screen edge (16).

### 4.12 MODAL LAYOUT

A dialog or sheet is a short screen. The surface (Dialog, Bottom Sheet) and its slot (Content, Body) carry no padding and no gap: space-none. Each block in the slot (media and text, a list, an input, the Button Group) is a section: padding section-padding-y top/bottom and section-padding-x left/right, FILL width, so blocks sit 32 apart and 16 from the top and bottom edges. Two or more list rows share one List block (gap stack-gap). The Header in a Full Width sheet keeps its own padding. Never add padding or gap to the surface or the slot. Why: one spacing system for screens and modals, so a block moves between a screen and a modal unchanged and every modal lines up the same. Source: designer, 2026-12-04.

### 4.13 GRIDS

tiles in 2 or more columns (feature tiles, sign tiles, picture options, stat cards, thumbnails) sit in ONE frame with grid auto layout (layoutMode GRID), never in nested Row frames or a wrap layout.

- Columns = items per row (2 or 3; 4 only for small thumbnails). Column sizes flex (equal). Row sizes hug. Gap stack-gap on both axes (row gap and column gap).
- Children FILL width. Cards that should match heights FILL height; tiles with a fixed art size hug.
- Place children in reading order, left to right, then top to bottom.
- A vertical list (icon + text rows, list items) is not a grid: keep it a vertical stack.

## Token reference (base defaults, not rules)

An app file may hold other values. Read the variable, never copy a number from this list.

Screen: Device screen-width 375 (iOS) and 360 (Android), screen-height 812 (iOS) and 800 (Android)

Spacing scale: space-none0 3xsm2 2xsm4 xsm8 sm12 md16 lg20 xl24 2xl32

Layout: screen-padding-x=md | section-padding-x=md | section-padding-y=md | section-gap=xl | group-gap=sm | stack-gap=xsm | text-gap=2xsm | inline-gap=xsm

Component: card-padding=md card-gap=xsm | list-item-padding-x/y=xsm list-item-gap=md | menu-item-padding=xsm menu-item-gap=xsm | no dialog or sheet tokens: modals use the Layout section tokens (4.12; sheet-gap removed v0.4.5, dialog-padding, dialog-gap and sheet-padding deleted 2026-12-05) | header-padding-x=md header-padding-y=2xsm | input-padding-x=md input-padding-y=sm input-gap=xsm | badge-padding-x=2xsm badge-padding-y=3xsm | tab-padding=xsm | button-padding-x lg=lg md=md sm=sm xsm=xsm | button-padding-y lg=md md=sm sm=xsm xsm=2xsm, button-gap=xsm

Radius: radius-none0 3xsm2 2xsm4 xsm8 sm12 md16 lg20 xl24 2xl32 full999 | Component: radius-input16 radius-surface24 radius-outer-surface32 radius-inner-surface16 radius-button16 radius-focus100

Stroke: stroke-default1 stroke-focus2 icon-stroke1.5 | Opacity: opacity-disabled25 | Size: list-item-min-height56
