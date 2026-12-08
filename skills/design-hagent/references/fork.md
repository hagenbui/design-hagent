# Fork apps: an app file is a copy of the base

Part of the design-hagent skill. Read when you start a new app, change an app's look or a part in a fork app, or update an app from a newer base. SKILL.md still applies.

## The model

The base is the framework. An app file is a duplicate of it, taken at one base version, the way app code is built on one release of a framework. The app changes what it needs, records what it changed, and takes a newer base on purpose: compare, choose, merge. Nothing syncs by itself, and nothing goes from an app back to the base except as a FINDINGS item.

Why: a wrap app carried a second layer of about 350 wrap variants that had to mirror the base by hand and broke on overrides. A fork has one layer, the parts themselves, and its look is a short list of values. Source: designer, 2026-12-07.

What is proven and what is not (2026-12-07), so you know what to trust:
- Proven on a copy of the base: a duplicate keeps every node id, variable id and collection id of the base (89 of 89 part sets, 369 icons and 5 collections matched). Keys of components, variables and styles are new in the copy, so never match by key. An app look written as 26 variable values, by name, reached every part in Light and Dark and changed nothing else.
- Not proven yet: changing the typeface through the Typography variables (and whether every text style follows), the start steps below on a real app, the whole update step, and done check 11 (one job, several parts) with APP_PREFIX set: it was written for library parts and may flag base pairs such as Dialog and Dialog Overlay. Report such a hit as "base pair, not a fail" and record a skill finding; never edit the script.

Until those are proven, do them one step at a time with the designer watching, and record every surprise as a skill finding.

## Starting a fork app (not proven yet)

1. The designer saves a named version of the base ("base YYYY-MM-DD", today's date, in its version history), then duplicates the base (file name menu > Duplicate), renames the copy and sends its link. The named version is what a later update compares against. A file can't be duplicated from the API.
2. The base version is today's date. It goes into the stamp. Never ask the designer for a version number.
3. List what belongs to the base only and ask the designer once before removing it from the copy: the blocks PROGRESS, AUDIT, CHANGELOG, ROADMAP, LOCKS and the frozen RULES, PATTERNS and WRAP LIST, and the base's preview and test frames on page Design. Keep the text node DONE CHECK SCRIPT.
4. With the designer's OK, add the app pages and blocks (SKILL.md, Files). From the Tier 2 Template take the block set, add PATTERNS and LOOK as empty blocks with a title, and, for RULES, only Claims, Changed since, Settings and Pending (references/app-rules.md, The start card). Leave out its wrap rules (1.1 mix model, 1.3 to 1.6), its "Built on" line, the "wrap vs fork" row and the App Components line. Where the template says base RULES, write this skill's `rules/`. Never copy rules from another app.
5. Write the stamp under the RULES title: "Fork of: base YYYY-MM-DD · skill Y · checked date".
6. Go on with the new app process (references/new-app.md). Its stage 5 starts by setting the values below, then builds screens from the file's own parts.

## Changing the look: values first

A look is mostly values. Change the value of an existing variable, in both modes where it has two:
- color: the ramps in Primitives, then the roles in Semantic (Light and Dark)
- shape and space: Dimension (radius, spacing, sizes)
- type: Typography (typeface, weight names). The text styles should follow (not proven yet: look at every style after the change).

Never rename or delete a variable or a style, and never add a mode: names and ids are what an update matches on. A new variable or style goes to the base first (FINDINGS T item, then the base ROADMAP). One that only this app needs takes the designer's OK and a MAPPING line.

To see Dark, set the Semantic collection to Dark on the frame. There is only one color collection in a fork.

## Changing a part

Ask in this order, and stop at the first yes:
1. Can a value do it (radius, color, type, spacing)? Change the value.
2. Would every app want it (a variant, a property, a fix)? It goes to the base: log a T item, and the app gets it at its next update. Until then the app uses the part as it is, or, with the designer's OK, step 3 with the MAPPING note "until base has it".
3. Does only this app need it? Copy the part inside the app file, name the copy `<App>/<Part>`, and change the copy. Its description starts "Fork of: base X, because ...". Screens then use the copy for that job and never the base part too (6.9). Add a MAPPING line: app part, the base part it came from, why. App parts live on a page App Components. A part that nests the original (Button inside Button Group, List Item inside List Card) keeps the original: copy the outer part too if it has to change there. A part with no base match is `<App>/<Part>` with the description "Local, no base match" and a T item as a base candidate.

Never edit a base-named part in place. If the designer wants exactly that, do it and add a MAPPING line "Changed in place: part, what, why", so the next update treats it as a conflict and not as a silent loss.

MAPPING in a fork app lists only what the app changed: app parts, parts changed in place, and variables or styles the app added. Changed values are not listed: the update finds them by comparing.

## Done check in a fork app

Use the loader (references/done-check.md). Leave APP_PREFIX empty while the file has no app parts. Once it has some, set it to the app's prefix ('App/' style), so the script also checks that no job is done by two parts.

## Updating from the base (not proven yet)

Run it only when the designer asks to take a newer base. The app's stamp says which base date it was forked from (N); the newest line of the base CHANGELOG says what is current (M).

1. Open the named version "base N" saved when the app was forked (none: ask the designer to open the base version history at that date). Compare base N with base M: which variables changed value, which parts changed, what was added or removed. Match parts and variables by id, styles by name.
2. Compare the app with base N: everything that differs is the app's own change. An "App rule:" line in a description is one: keep it when the base description changes.
3. For each base change: if the app did not touch that item, it is safe to take. If the app touched it too, it is a conflict. Show the designer the safe list for one OK, and both sides of each conflict to choose from: keep the app's, take the base's, or merge by hand.
4. Apply what was chosen, easiest first:
   - a variable value: set it by name
   - a property on a layer that exists in both: set it on the node with the same id
   - a layer added or removed: rebuild simple ones; vector and image layers are pasted by the designer
   - a whole new part: the designer pastes it from the base once, then rebind its variables and styles by name. A pasted or rebuilt part or layer has a new id: note it in MAPPING, so the next update matches it by name
5. Compare again. The app must now differ from base M only by its own changes. Run the done check, then move the stamp to M.

Compare what was authored (a binding by its variable name, a raw value, a layer's own properties), never a resolved number. A resolved radius or a hugged width changes whenever a value changes, and reads as a difference that is not one.

The compare tool is not in the skill yet: it comes with the first merge test. Until then an update is done by hand with the designer, part by part.
