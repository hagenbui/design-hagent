# Design review: UX and accessibility (read only)

Part of design-hagent since skill 2.19 (was the separate skill design-hagent-review, version 1.0). Rewritten from the legacy Varmeta skill mobile-design-review (rulebook 2.0.0, verified 2026-09-20).

This review judges whether screens work for people: legibility, tap areas, navigation, states, errors, paywall honesty, permissions. It never changes the design.

## How it fits with the rest of the skill

- The done check (SKILL.md) asks "is it built right": tokens, text styles, bindings, parts, structure. Run it first.
- This review asks "does it work for the user". Run it after a flow section is done, or when the designer asks.
- In a file of this system, follow "Start of a session" in SKILL.md first (the app's RULES block in full). A file rule wins over a review rule. If they clash, report it as a question, not a failure.

## Boundaries

- Read only. Never edit the file, never post Figma comments, never move findings into a Figma block unless the designer asks.
- Report in English or Vietnamese, whichever the designer picks (step 1). Labels and statuses in this file are written in Vietnamese; in an English report use the English labels in references/review-report.md. Rule names may stay in English. A lesson for SKILL FINDINGS is written in English (SKILL.md, Languages).
- Static design only. Never report on focus order, screen readers, animation, speed, keyboard, network or real error recovery: Figma can't show them.
- No accessibility score or "compliant" claim from Figma.
- Taste is not a failure. Label it "Góp ý UX" and keep it separate.

## Steps

1. **Scope.** A node link means that node only. A file link means the flow or section the request names; if it names none, the section edited most recently, and ask only when there is no clear pick. A PDF or image means visual review only: rules that need layer data become "cần kiểm tra". Always ask the report language (English or Vietnamese) before you write the report, unless the request names it: one short question at the start, together with any scope question, then read screens while you wait. Never pick the language from the designer's message alone. Why: the designer wanted Vietnamese and the review guessed English from the message (designer, 2026-12-01).
2. **Inventory.** List the screens in scope by node id (names are labels only, duplicates stay separate). Mark each as screen, overlay (dialog, sheet), part, art or system UI. Write down every item left out and why. Say the inventory is complete only after the count matches the scope.
3. **Context.** Read the file's text styles, color variables, the shared parts and the flow arrows or jump tags. Flows come from arrows, jump tags, prototype links or notes, never from where frames sit on the canvas.
4. **Units.** Find out the target platform and how Figma units map to pt (iOS) or dp (Android). Until that is known, size rules are "cần kiểm tra", not fail.
5. **Batches of five.** One use_figma call per batch reads the layer data of all five screens at once and returns their screenshots with `node.screenshot()` (at most five per call); never one call per screen, and never get_screenshot to look at a screen. Per screen: a readable screenshot, then the layer data you need (sizes of tap wrappers, text size and weight, fills, hidden layers, clipping). Walk the rules in references/review-rules.md that apply. Keep a short note per screen so the work can resume.
   Color (DR-101 to DR-110): for DR-107 compare the luminance of the fills involved (from layer data, in both modes, Light and Dark), since a screenshot arrives as an image you usually can't turn gray; DR-110 on art or gradients usually ends as "cần kiểm tra"; and list the hues in use with where the primary appears. Judge against the app's palette rule and references/color.md. When the palette itself fails (DR-101, DR-103, DR-104, DR-106, or base placeholder colors under DR-111), or the app has no palette rule, add one "Góp ý UX" naming one or two options from references/color.md that fit the brief (a recipe or a Wada starter palette, by name and combination number) and which roles they would fix. It is a suggestion for the stage 3 Approval loop, never a change: the review stays read-only.
   Look and smart UX (DR-111 to DR-122): count the generic tells from references/identity.md per screen, and list which signature elements each moment screen uses. Judge against the app's approved style and art rules (any heading, including an ART DIRECTION block); with none, report DR-111 to DR-114 as "Góp ý UX" and suggest a signature kit. For the finish (DR-121), read corner radius and smoothing, padding, effects and strokes from the nodes in the same call; for haptics and gestures (DR-122), read the flow arrow labels and Motion lines.
6. **Flow rules.** Check the "flow" rules once per flow and point to that from each affected screen.
7. **Report.** Follow references/review-report.md: build the HTML report (screenshots with numbered dots, New, Still open and Solved marked against the last review), then give the designer the path and the summary in chat. Write a Figma doc only if asked.

## Evidence

- No evidence means "cần kiểm tra" (needs verification), never pass.
- A missing state on the canvas does not mean the rule doesn't apply.
- Tap size: measure the tappable wrapper, not the icon glyph.
- Contrast: only on flat fills you can read. Gradients, images, transparency or blends need a pixel check, otherwise "cần kiểm tra". WCAG sizes are in pt (1 pt = 1.333 px), not Figma pixels.
- Ignore hidden layers. Respect clipping that is on purpose. A chip cut at the edge may mean scrolling: check before calling it lost text.
- One screen failing to load is logged and the review goes on. If access or quota stops the run, report what was done and what is left.

## Talking to the designer

Plain language, no code talk, no em dashes. Lead with the count of issues by priority, then the top three. Say what was not checked and why.
