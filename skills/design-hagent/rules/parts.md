# Part rules

Part of the design-hagent skill. These are the general rules, the same for every app. They were the base file's RULES and PATTERNS blocks until skill 4.0 and keep their numbers, so "base 4.6" in older text means 4.6 here. An app's own rules are in its file and win over these where they differ; the designer's chat wins over both.

Read before you build, change or describe a part (a component or component set). Screens only use parts, so a screen task needs just "Using parts" below.

## Using parts

- Use base components and the preset use cases (Dialog & Modal "Use cases", Bottom Sheet Overlay, Dialog Overlay). Never detach, and never use sub-components or modules.
- The annotation layer follows the same rules: jump tags, case labels, notes and preview boards. Build each one once as a part with styles and tokens, and instance it. Never build tags or labels from raw text in a script.

- Four lines from the part rules below also bind every screen: sm and xsm buttons are never a screen's main action (6.2); a field never appears without its label (6.8); a button over a photo, video or the camera uses Emphasis Floating, never a per-instance fill override (6.19); never override an edge, a shadow or their modes on one screen (6.21).
- After a new pattern or part, scan the whole file for the same job (text, layer names, part usage) and reapply it in the same pass. Log what you replaced and what you left on purpose, with the reason.

### 6.9 ONE PART PER JOB

In an app file, each job (list row, list card, header, input, and so on) uses exactly one app part: the one MAPPING lists for its base part. Differences become variants or styles of that part, never a second part, a detached copy or a stray component. A new look goes through the approval loop as a new variant. DONE CHECK 11 flags a job done by two or more app parts. Why: three kinds of list rows make screens look unrelated, agents copy whichever they find first, and every fix has to be made three times. Source: designer, 2026-11-28.

### 6.10 TAP TARGET

Every tappable part gets a tap area of at least 48 by 48, added in code (iOS hit-test inset, Android minimumInteractiveComponentSize), even when its visual is smaller (Close X, small icon button, check box, chip, star). Figma parts keep their visual size: no 48 frame or tap layer in Figma. A tappable part under 48 says "Tap area: 48 added in code (6.10)" in its description. Why: a small target makes people miss; 48 meets both the M3 48 dp and the HIG 44 pt minimum, and adding it in code leaves layout and padding unchanged. Source: designer, 2026-11-28 (choice C1, roadmap F32).

### 6.22 NO TYPED SEPARATORS

A line of short items ("Market · Near Mint · Source · 2h ago") is never one text node with "·", "|" or "•" in it. Build it as a horizontal auto layout row (hug, centered, gap from the spacing tokens) of one text item per value. The separator is a small vector dot (3 by 3) inside each item, before its text, behind a boolean (showSeparator) that is off on the first visible item, so no stray dot is left when an item is hidden. Fill the dot with the same secondary foreground token as the text: no opacity on text or separators. One item, the longest variable one, fills and truncates with an ellipsis; the rest hug and never truncate. Prefer fewer items, and give items of a different kind a different treatment (condition as a chip, price label beside the price) before adding a dot. Why: typed dots can't be hidden, truncated or styled per item, and their spacing shifts with the font. Source: designer, 2026-12-03.

## 6 COMPONENTS

### 6.2 BUTTON PADDING

one container carries all padding. No label frame: icon, label text and icon sit directly in the button. Bind left/right to button-padding-x-[size] and top/bottom to button-padding-y-[size], never raw space-* tokens. Gap between icon and label = button-gap. Heights: lg 56 (x 20, y 16), md 44 (x 16, y 12), sm 36 (x 12, y 8), xsm 28 (x 8, y 4). Heights are visual; the 48 tap area is added in code (6.10). sm and xsm are for dense or inline UI (chips row, inline actions), never a screen's main action. Icon buttons keep equal padding. Base components Button and ButtonDestructive follow this.

### 6.3 LIST ITEM

one row frame, padding list-item-padding-x / list-item-padding-y, gap list-item-gap between leading, text and trailing. Text Container sits directly in the row (no extra wrapper), FILL width, gap text-gap-tight. Title Label/label-lg-semibold (fg-primary), sub-title Label/label-sm-medium (fg-secondary), per 7.11. Never bind raw space-* or other components' tokens.

- Min height Size/list-item-min-height (56): a one-line row stays 56 so it clears the tap target; a two-line row grows past it. Never fix the row height.
- Radius radius-inner-surface (16), not radius-surface: the row sits 8 inside the List Card edge.

### 6.8 INPUT

InputField states: Placeholder, Input, Focus, Input Focus, Error, Error Focus (_Input/Field carries them).

- Fill Background/Neutral/bg-neutral-fill in every state, the same fill as Neutral buttons.
- Rest (Placeholder, Input): no outline; the neutral lit edge instead (6.20: border-neutral-start to border-neutral-end, 1 px inside, stroke-default), so a field sits in the same soft, lit family as buttons, chips and cards.
- Focus: Border/Brand/border-brand outline plus the halo, effect style Focus/focus-brand. Error: Border/Error/border-error outline; Error Focus adds Focus/focus-error. Focus never thickens the border. No halo without focus.
- Contrast exception (designer decision, 2026-12-06): at rest the field edge and fill are under the 3:1 non-text contrast of WCAG 1.4.11. The label above every field (7.11), the placeholder and the fill identify it; Focus and Error outlines stay at 3:1. A field never appears without its label. Revisit if a review or accessibility audit asks for it.
- The field frame clips content, because Figma draws a shadow spread only on a clipping frame.
Why: a full 3:1 ring was the one hard, heavy line in a soft and lit system; the label and fill carry the affordance, and the states that need attention keep a strong outline. Source: designer, 2026-11-24 (roadmap F25); soft field 2026-12-06 (preview on page Design, option C).

### 6.19 BUTTON FILL AND SHADOW

Switched by mode (6.21): the shadows below show when the frame sets Shadow to On, the outline when it sets Edge to Lit; both are Off by default, and with Edge Off the Neutral fill is the tint Background/Neutral/bg-neutral-fill-flat. Buttons lift by state; there is no Shadow property. Default: effect style Button/shadow-brand (Primary), Button/shadow-error (destructive Primary) or Button/shadow-plain (Neutral), a contact layer plus a lift layer with negative spread, so the shadow sits under the button and never rings it. Pressed: the matching -pressed style (contact only). Disabled and Ghost: no shadow. Outline: Primary and Neutral Default and Pressed carry a 1 px inside linear stroke, top to bottom, Border/Neutral/border-highlight at the top fading to Border/Neutral/border-highlight-fade by the middle, so only the top edge catches light. Neutral uses Border/Neutral/border-neutral-start to border-neutral-end in the same slot: in Light Color/Neutral/15 darkens from 5% at the top to 15% at the bottom, so the bottom edge sits in shade (a white highlight cannot show on the light Neutral fill, and a solid ring reads as an outlined button); in Dark they are the white top highlight. Disabled and Ghost have none; never Alpha/* tokens on a button edge. Neutral fills with Background/Neutral/bg-neutral-fill (Light: frosted white, Color/Neutral/100 at opacity-70; Dark: foreground 15%) and always has a background blur 20 (in Button/shadow-plain and -plain-pressed, and Button/blur-plain on Disabled); a button never uses a surface token (bg-primary, bg-secondary). An app tints its shadow through Effect/shadow-brand and Effect/shadow-brand-lift. Buttons over photos, video or the camera use Emphasis Floating (Button, IconButton and both destructive sets): bg-floating, blur, lit edge, no lift shadow; never per-instance fill overrides (designer, 2026-12-05). Why: the old grey halo looked dirty on colored buttons, Pressed and Disabled looked raised, a Neutral button on bg-primary vanished on a dialog or sheet of the same color, the old Alpha/* rim turned dark grey in Dark mode and ringed every button, a white highlight alone left the light Neutral button with no edge, and over photos the thin see-through fill left the Neutral label unreadable (designer, 2026-12-05). Source: designer, 2026-12-05.

### 6.20 EDGE LIGHT

Switched by mode (6.21): the lit edge shows only when the frame sets Edge to Lit, Off by default; every lit edge binds its stroke weight to Edge/edge-weight. Parts that float, can be pressed, or are a raised surface carry a lit edge: a 1 px inside linear stroke, top to bottom, fading out by the middle, as if lit from above. Brand and colored fills use Border/Neutral/border-highlight to border-highlight-fade. Neutral, track, frosted and surface fills use Border/Neutral/border-neutral-start to border-neutral-end (Light: a soft shaded bottom; Dark: the top highlight). Applied: Button and IconButton (Primary and Neutral, Default and Pressed), SwitcherTab/Segment selected, Switcher Floating, and the surfaces Card, List Card, Bottom Sheet and Dialog (neutral stops, stroke-default). Next, each with its own preview: Chip, Floating Close Button, Floating Ads Button, Toast, Bottom Navigation. Never on list rows, stacked or not (the edge goes on the card around them; a per-row edge reads as a grid), inputs at Focus or Error (their outline, 6.8; resting inputs take the neutral lit edge), dividers or art frames; never a full ring; never Alpha/* tokens on an edge. Floating controls over photos, video or camera use Background/Neutral/bg-floating with background blur 20. Why: one light source gives every raised, floating or pressable part the same tactile edge in both modes, without heavy shadows; on surfaces it replaces the flat outline, so a card or sheet reads as one raised plane. Source: designer, 2026-12-05; surfaces added 2026-12-06 (from an app preview).

### 6.21 STYLE SWITCHES

Two collections switch a look by variable mode, set on a page or a frame the same way as Light and Dark: Edge (Off, Lit) and Shadow (Off, On). Off is the default of both, so a file that sets nothing is plain.

- Edge Lit draws the lit edge (6.20) through Edge/edge-weight. Off sets it to 0, and the Neutral fill of buttons and inputs changes from frosted to a tint through Edge/edge-neutral-fill, so they stay visible without an edge.
- Shadow On draws the button shadows (6.19) through the Shadow numbers. Off sets them to 0. It covers the Button/shadow-* styles only: Elevation, focus halos and overlay shadows stay.
- An app picks its two modes once, sets them on every page that holds screens or parts, and notes them under Settings in its RULES. Never mix modes between screens of one app, and never override an edge, a shadow or a Neutral fill on an instance to get the other look (DONE CHECK 12).
- A new part with a lit edge binds its stroke weight to Edge/edge-weight; a new Neutral fill binds Edge/edge-neutral-fill, never bg-neutral-fill or bg-neutral-fill-flat directly.
Why: the lit, raised look suits premium apps only, and redrawing it per app or per wrap was repeated work; a mode also reaches base parts nested inside wraps, which overrides cannot. Source: designer, 2026-12-07 (preview on page Design, tinted fill chosen for Off).

## 8 NAMING

### 8.1

Private parts (not for direct use) start with "_" so they stay out of the published library. Never ".".

### 8.2

Property names are plain words, no "?" (Enabled, Label, Scrollable, Required). Booleans that show a layer start with "Show" when the layer name alone is unclear.

### 8.3

Component names follow Material 3 / HIG terms (Dialog, not Dialogue).

## Describing a part

Every public base part and every app part has a description in this form (base roadmap F1, R1). Agents find parts through search and read this text, so write only facts the part really has.
- Use for: the job it does.
- Do not use for: each wrong job, with the part to use instead.
- Pairs with: the parts it sits with or inside, and where (bottom bar, header, List Card).
- Properties: only those that exist, with defaults. No hypothetical variants.
- States: the ones the part has.
- Motion: only when the part moves or changes state visibly. Trigger, response, duration token, easing token, and what Reduce Motion shows instead (references/motion.md). Example: Bottom Sheet | open | slides up, scrim fades | duration-md, easing-enter | Reduce Motion: fade.
- Invalid combinations: what must not be set together, written as the problem plus the fix.
- Rule refs and the date last reviewed.
- App rule: in an app file only, one line: what this app alone asks of the part (references/app-rules.md).

App parts also start with "Wraps: ...", "Fork of: ..." or "Local, no base match" (mix model). Set a description only on a component or component set, never on an instance.

## Component pages

Every component page holds one frame "Doc / <page>", built by `scripts/component-page.js`, never by hand: per public part a block "Part / <name>" with Head, Component (the part itself), Usage, Related parts and Rules as links, and Changelog (base only); then Private parts and Examples.

- The text comes from the part description. To change it, change the description (above) and run the builder again. A new part is described first, then the builder runs on its page.
- Find a part by name, never by its place on the page.
- A rule added or renumbered: update the rule index at the top of the builder.
Why: pages had three layouts, some under a third-party kit's placeholder header, and usage was only in the description panel. Source: designer, 2026-12-07.

## Gotchas when building parts

- A part that shows data: worst-case content pass before it is done (references/app-flows.md).
- After a set grows: lay its variants out in a grid (rows by style, columns by size and state), resize the set, widen its section, shift the nodes to its right, and check top-level overlaps. A screenshot taken inside the same script can show variable colors as black; check with get_screenshot before fixing anything.
- A component description stores a straight apostrophe as `&#39;` and a straight double quote as `&quot;`. Write "Do not" instead of "Don't", and use curly quotes or none. Read a description back after writing it.
- A base icon slot keeps its 20 to 32 size when swapped, so use a separate Art swap property for large art.
- Changing a FONT_FAMILY or weight variable can fail with "unloaded font Noto Sans ..." because the text styles briefly fall back. Load the named Noto fonts and the new fonts first, then set the values. Inter's semibold style is "Semi Bold" with a space.
