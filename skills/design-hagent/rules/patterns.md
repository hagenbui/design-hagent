# Pattern rules

Part of the design-hagent skill. These are the general rules, the same for every app. They were the base file's RULES and PATTERNS blocks until skill 4.0 and keep their numbers, so "base 4.6" in older text means 4.6 here. An app's own rules are in its file and win over these where they differ; the designer's chat wins over both.

Read only the section you need: onboarding (3.1), dialogs and sheets (6.1, 6.4, 6.7), empty states (6.5), ad slots (6.6). Skip the file for work that touches none of them. Grids are 4.13 in layout.md.

### 3.1 ONBOARDING PAGE

(first-run pages, one message each, 3 pages):

- Zones top to bottom: Media, text section, bottom bar, Nav Bar. The Status Bar is absolute at the top, over the Media. No Header.
- MEDIA: a container from the top of the screen to the text section, edge to edge, radius none, fill bg-secondary, width and height FILL. Never a fixed height. Art is centered inside, with card-padding around it.
- TEXT SECTION: padding screen-padding-x and section-padding-y, gap group-gap, height hugs. Contents: the text pair, then the Page Indicator, all centered.
- TEXT PAIR: gap text-gap-loose. Title is Title/title-sm-semibold in fg-primary, one line (about 26 characters at 360 wide). Body is Text/text-md-regular in fg-secondary, 2 lines at most (about 80 characters), one or two short sentences (7.10).
- PAGE INDICATOR: the variant for the current page, centered under the text pair. Never text like 1 of 3.
- BOTTOM BAR: one Button, Primary lg, full width, bar padding screen-padding-x and section-padding-y. Label Continue, and Get started on the last page. No second button and no Skip: every app shows all 3 pages (designer, 2026-11-14).
- All pages share one layout: only the media, the title, the body and the Page Indicator variant change. Screen height is the device height. Reference: page Templates, A3 to A5.

### 6.1 MODAL ALIGNMENT

(dialog, bottom sheet, alert). Center by default; start (left) when the user has to read or act.

- CENTER: short single-message modals. Alert, confirmation, success/error, permission blocked (6.18): icon or illustration + title + body of 2 lines or less + buttons. Aligned with Apple HIG alerts and Material 3 dialogs with a hero icon.
- START: body runs 3+ lines or has more than one paragraph; the modal holds a list, options, form fields or toggles; bottom sheets with mixed or scrolling content.
- Test: if the content can be said in one breath, center; otherwise start. Never mix alignments inside one modal.
- Build from the presets in "Use cases (copy these)" on page Dialog & Modal (Alert, Confirm, Long message, Form, Sheet Feature, Options, Long content). Edit slot content directly with plain layers and real components (Button, InputField, List Item); never use sub-components or modules. Content frame: media + Text, gap group-gap, padding per 4.12 like every block in the slot; Text gap text-gap-loose, padding 0, so text lines up with inputs and buttons. The old _Modal&Dialog/Module set is deleted. Buttons always fill width (side by side; stacked if labels are long).

### 6.4 MODAL SURFACES

Dialog and Bottom Sheet are the surface only. No dim layer, no status bar, no screen-size wrapper inside the component. The dim behind a modal is implied (code uses bg-scrim); do not draw it in components.

- Dialog: 343 wide on iOS (screen width minus screen-padding-x each side; 328 on Android 360), height hugs content, centered on the screen.
- Bottom Sheet Hug: height hugs content, never taller than Fill.
- Bottom Sheet Fill: 760 tall on iOS = screen 812 minus Status Bar 44 minus space-xsm 8, so the top edge sits just under the status bar and the screen behind still shows (Apple HIG large detent; Material 3 expanded sheet).
- Floating style: 16 (screen-padding-x) from the sides and bottom. Full Width style: touches both sides and the bottom, holds the Nav Bar. Floating Fill is 744 (760 minus the 16 bottom gap).
- BOTTOM SHEET OVERLAY: ready-to-use full screen (dim bg-scrim + sheet placed as above, size from Device). Use it for sheet screens in mockups and flows; its Bottom Sheet props and Body slot are editable from the overlay. Use plain Bottom Sheet only when composing your own overlay.
- DIALOG OVERLAY: same idea for dialogs: full screen, dim bg-scrim, Dialog centered with screen-padding-x each side (width follows the device). Dialog props and Content slot editable from the overlay.

### 6.5 EMPTY STATE

centered in the remaining space. Content centers on both axes, padding none. Order top to bottom: art (own Section, centered), text pair, action. Leave out the art or the action only when the state has none.

- Art: one local art part per state, always 120 by 120, named `<App>/Art/State/<StateName>`. Never reuse one image for two states. In the base the art is a placeholder (6.7).
- Text pair: title Title/title-md-semibold (fg-primary), body Text/text-md-regular (fg-secondary), both centered, gap text-gap-loose (4.1).
- Action: one to three Buttons, size lg, stacked and centered right under the text pair. Never list rows, not pinned to the bottom bar. Nav or bottom tabs stay. Allowed sets, top to bottom: Primary; Primary + Ghost; Primary + Secondary; Primary + Secondary + Ghost; Primary + Ghost + Ghost. Primary is always first, and there is only one.
- Button width: a single button hugs its label. With two or three, the stack hugs its widest button and the others fill that width. The stack is centered, never full screen width. In Figma: stack frame hugs, the widest button hugs, the others fill container.
- A button label is a verb that leaves the state (Back to chat, Try again). If the state resolves itself (waiting, loading), leave the buttons out.
- Body copy: 2 lines max. Each line is one complete thought; break at a sentence or clause end, never mid-phrase. Get the break by writing short sentences that fit one line at 360 (about 40 characters), not with hard returns, so translations reflow.
- Errors and no-result states use this same layout: swap the art, the copy and the button labels. No second layout.
- Flow placement: an empty state is a case, so it sits in a darker sub-section under the step it branches from, named "number Flow => Empty: state" (designer, 2026-11-16, from the trial app).

### 6.6 AD SLOTS

(placeholders for SDK ads: the SDK draws the real ad, the slot shows its size and label. Sizes come from the team's ad design system, 2026-11-14):

- Width follows the screen (FILL). Height is fixed per format: Banner 56, Native Medium 140, Native Large 230. Full Native fills the whole screen (screen-height from Device).
- Standard AdMob sizes for mockups: Banner 320x50 and MREC 300x250 keep their pixel size and sit centered in Content. Other fixed sizes (large banner 320x100, tablet banners 468x60 and 728x90) are not built yet.
- Other native heights in the source (90, 190, 250, 276, 360) are not built yet. Add one when an app needs it, with the designer's OK.
- Place a slot full-bleed in Content, between Sections, never inside a Section (4.8).
- Every ad shows the AD label (Badge) next to its title.
- Content limits: title 25 characters at most, description 90 at most. Media ratios 16:9, 1:1 or 4:3 for wide media, 9:16 for tall media.
- While the ad loads, show State Loading at the same size, so the screen does not jump. Never collapse the slot.
- Open: where the banner zone sits in the screen shell (2.2).

### 6.7 MODAL MEDIA

(the icon or art at the top of a dialog or sheet):

- In the base it is a placeholder. A dialog uses the icon part (size 2xl, 32). A sheet uses the Illustration part (size xl, 96), which shows its size in a text box.
- Final art is never drawn in the base. The placeholder only says what the message is about. Each app replaces it with its own stylized illustration of that same context (a lock for blocked access, a bell for reminders), drawn in the style of that app (tier 2). The base fixes the slot and its size only.
- Keep the slot size when you swap the art: 32 in a dialog, 96 in a sheet. Art that needs another size is a finding for the designer (T item), not a local change.
- For mockups, use the icon that fits the context of the message, or leave the Illustration text box. The context stays the same when the app draws its own art.
