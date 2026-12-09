# Done check

Part of the design-hagent skill. Run it after every batch (one flow section, one set of parts, one rule reapply) and before you say anything is done, so mistakes don't spread into the next batch. It asks whether the work is built right. Annotation layers count.

## 1. Run the script

In the base and in a fork app, send `scripts/done-check-loader.js` as one use_figma call in the file you are checking, with ROOT_ID set (a screen, a section or a component). APP_PREFIX stays empty in the base and in a fork app with no app parts; once a file has app parts, set it to the app's prefix ('App/' style), which adds the checks for app parts (a layer wider than its part, one job done by two parts). The loader runs the text node "DONE CHECK SCRIPT" that the base and every fork file carry, after checking by hash that it has not changed since it was reviewed (a check against drift, not a security check). It reads nodes only.

- A wrap app or an old file has no script node (the loader would answer "NO SCRIPT IN THIS FILE"): send `scripts/done-check.js` in full instead, with ROOT_ID and APP_PREFIX set.
- The loader answers "SCRIPT CHANGED" or "SCRIPT NOT AS EXPECTED", or throws: do not run the file's copy. Tell the designer, then send `scripts/done-check.js` in full. A fork made before the last script change answers this until its node is replaced (MIGRATIONS.md).
- Never edit either script to make a count go away.

The script covers checks 1 to 12, listed at the top of scripts/done-check.js (raw values, text styles, lookalikes and names, shell order, width, crops, button fill, style modes). Its answer also names the Edge and Shadow modes the root resolves to.

## 2. Check by hand

Check every group that matches what you touched, never a subset, and name any item you skipped.

Every batch:
- DC-01 text with font, size or tracking set directly, a style from another library, or a style not in the 7.11 table
- DC-02 bound fills or strokes whose stored fallback color differs from the variable's resolved value (references/figma-gotchas.md)
- DC-03 tokens, colors or styles that are not in the approved lists
- DC-04 instances whose fills, strokes or effects differ from their main component (leftover overrides), and detached instances
- DC-05 no real names, emails, phone numbers, addresses or websites of people, developers, studios or companies in any text layer (search for known names, replace with placeholders)
- DC-06 the app's RULES block is within its limit (start card 3,000 characters, old form 10,000: references/app-rules.md), and no line under Claims or "Changed since" is over its limit or age: trim logs now, without asking. Still over: tell the designer which rules could move (SF-10)

Screens:
- DC-10 screen sizes against the app's screen size rule (read it again, another session may have changed it), else general rule 2.1
- DC-11 text level (7.13): no eyebrow or overline, no "Tap to", "Swipe to" or "Tip:" text, no subtitle repeating its title, no optional part text left on with filler, supporting lines within the app's Text level; screens raised to Guided are noted in the app's RULES
- DC-12 separators (6.22): no text node holds values split by a typed "·", "•" or " | " on one line (a bullet at the start of a paragraph line is fine); the dot is off on the first visible item; no opacity on dots or text
- DC-13 line breaks: text you touched that wraps to two or three lines and is not a paragraph has had the balance pass (references/identity.md, Premium finish), and the screenshot shows no lone last word
- DC-14 stray edges: hand-placed children (absolute, or in a frame without auto layout) whose left, right or center edge sits 1 to 8 px off a sibling's or the frame padding's edge, unless an app rule offsets them. Skip the insides of instances and vector art
- DC-15 signature (once the app has approved style or art rules): each moment screen you touched uses at least one signature element, and no screen still shows the base placeholder typeface or colors, except logged known limits, wireframes and choices an app rule made (references/identity.md)
- DC-16 style switches (6.21): the app's Edge and Shadow modes are noted under Settings in its RULES and set on every page with screens or parts; the script's styleModes for each screen match them, and no instance overrides an edge stroke, a button shadow or a Neutral fill to get the other look
- DC-17 annotations: on every screen you touched or copied (copies keep the source's), annotations, nested ones too, and nearby notes match the screen; edit any that don't, in their language

Flows:
- DC-20 transitions: every arrow label and jump tag names its transition type, "Trigger · Type" (references/motion.md)
- DC-21 standard app flows: each flow in references/app-flows.md is in the sitemap and on page Design, or the brief rules it out
- DC-22 language flow: the first-run language step and the Settings Language row and list are in the sitemap and on page Design (or the brief says single-language); the Settings list has no Save button, exactly one option is Selected, every name is in its own language
- DC-23 edge cases: every feature section you touched has, for each case in references/app-flows.md that applies, a case sub-section or a FLOWS line ("Covered by ..." or "N/A: reason"); name any case with neither
- DC-24 permissions (6.18): no custom ask before a system alert; the arrow goes straight to the labeled system alert mock; the blocked modal appears only where the system will no longer prompt

Parts:
- DC-30 inside every part you touched: slot content and each nested instance, not only the outer layer, have text styles, bindings and effects that match the rules and the main component (SF-1)
- DC-31 buttons whose height, radius or padding don't match their size variant
- DC-32 icon vectors whose stroke weight doesn't follow the app's icon size rule (on the icon part or in LOOK; none: log a Q finding)
- DC-33 every part you used or touched: the "App rule:" line in its description, if any, is followed on the screens you touched

Color (references/color.md):
- DC-40 every app color variable has a value in Light and in Dark
- DC-41 no bg-* variable on text or an icon
- DC-42 each part you touched is looked at in both modes

Wrap apps also check the wrap items in references/legacy-wraps.md.

## 3. Report

- Fix every flag, or list what is left and why.
- Report only counts that aren't zero, with up to 10 node ids each. Never full node dumps.
- Then look at the screens you touched at a small size, at 375 and 360 wide, with `node.screenshot()` in the same use_figma call as the check or the next one (up to five per call). A screenshot shows resolved variables, so it can't show wrong bindings or fallback colors: counts first, screenshot second.
- In the base, rewrite the HANDOFF section if it is older than the newest changelog line.
- If the designer told you to skip the check, or the turn only edited agent blocks, say so in one line.
