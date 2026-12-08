# What each skill version changes in a Figma file

Part of the design-hagent skill. Read at the stamp check, when a file's stamp names an older skill version: apply the versions in between, oldest first, then move the stamp. Every step that creates a block, edits RULES or deletes anything needs the designer's OK for that file; the stamp line and log trims do not (the check-work skill, Versions; SKILL.md, Writing agent blocks). Also read when the designer takes a cleanup offer. Versions not listed changed nothing in the files. Full history: CHANGELOG.md in the repo.

## 4.1 (draft, 2026-12-08)

**App rules move next to what they govern** (references/app-rules.md). RULES becomes a start card of 3,000 characters or less. Fork apps; a wrap app only when the designer asks, and its mix model rule 1.1 and wrap rules stay in RULES. Until an app is moved it works as before.
1. Read RULES in full. List every section with its new home from the table in references/app-rules.md, and what the skill already says (the read table, how forks and parts work) as "delete". Show the designer the list for one OK.
2. No PATTERNS or LOOK block in the file: creating one is part of that OK. Without it those rules stay in RULES.
3. Move the text word for word, each rule with its "Why:" and source: a part rule as the "App rule:" line of that part's description, a "when to use" as the variable's description, the rest into its block. Read each one back.
4. Only then cut it from RULES. RULES keeps the stamp, Claims, Changed since, Settings and Pending.
5. CHANGELOG lines with the list of moves. Run the component page builder on pages whose parts gained an "App rule:" line.

The fork stamp is "Fork of: base YYYY-MM-DD · skill Y · checked date": the base version is a date (the check-work skill, Versions), and an agent rewrites a stamp that says "base vX" without asking.

## 4.0 (2026-12-07)

**General rules left the files.** The base blocks RULES and PATTERNS are now `rules/` in this skill, word for word, with the same numbers:

| Old place | New place |
|---|---|
| base 2.x, 4.x (4.13 included) and the token reference | rules/layout.md |
| base 6.2, 6.3, 6.8, 6.9, 6.10, 6.19, 6.20, 6.21, 8.x | rules/parts.md |
| base 7.x | rules/type.md |
| base 3.1, 6.1, 6.4, 6.5, 6.6, 6.7 | rules/patterns.md |
| base 1.1 to 1.3 (ownership) | SKILL.md, Working alongside other sessions |
| base 6.18 (permission ask) | references/app-flows.md, Permissions |
| base 10.1, 10.2 and the done check list of SKILL.md | references/done-check.md (items DC-xx) |
| base 10.3 (a reason for every override) | references/legacy-wraps.md; a fork app lists its changes in MAPPING (references/fork.md) |
| SKILL.md "no separators typed into text" | rules/parts.md, 6.22 |
| SKILL.md Core principle, WRAP SET, wrap recipes | references/legacy-wraps.md |

The general rules version is now the skill version. "Base rules v0.4.8" is the last version the base blocks had. The copy was taken on 2026-12-07 after rule 6.21 (style switches) was added; a rule written into the base blocks after that is not in `rules/` and has to be carried over by hand.

**New apps are forks.** An app started on 4.0 or later is a duplicate of the base, not of the Tier 2 Template, and has no wraps (references/fork.md). Its stamp reads "Fork of: base YYYY-MM-DD · skill Y · checked date".

**Wrap apps (every app started before 4.0) keep working unchanged.** To move a wrap app's stamp to skill 4.0:
1. App Color: modes Light and Dark, both filled, and variables with the base Semantic names. The renames and the fill table are in references/color.md ("Filling App Color") and in CHANGELOG.md under 4.0.
2. In its RULES block, where a line says to read the base RULES block, point it to this skill's `rules/` instead.
3. Nothing else. The wraps, MAPPING and the wrap list stay as they are.

**Style switches.** Per app, with the designer's OK: pick the Edge and Shadow modes (rule 6.21), set them on every page with screens or parts, and note them under Settings in the app's RULES. An app that sets nothing is plain.

**Done check.** Base and fork files run it through `scripts/done-check-loader.js`. A wrap app sends `scripts/done-check.js` in full. When the script changes: change the base text node with the designer's OK, copy it to `scripts/done-check.js`, and put the new hash into the loader (EXPECTED). A fork made earlier still holds the old text and answers SCRIPT CHANGED: replace its node with the designer's OK, and send the script in full until then.

**Still to do in the files** (each needs the designer's OK; a base session offers these once, only what the file still shows; when one is done, delete its line here):
- Base: remove the frozen blocks RULES and PATTERNS once nobody uses skill 3 (WRAP LIST stays while any wrap app exists).
- Base: move old CHANGELOG, AUDIT and finished ROADMAP entries out of the blocks agents read.
- Base: take the app names out of the comments of the text node DONE CHECK SCRIPT, then put the new hash into the loader (EXPECTED).
- Tier 2 Template: its stamp still says skill 2.8. It is no longer the start of new apps.

## 3.0 (2026-11-28), wrap apps

Base block WRAP LIST; every wrap app holds a wrap of every row; MAPPING gets a Status column (Checked, Not checked); the stamp gains "wrap list Z" (references/legacy-wraps.md).

## 2.8 (2026-11-18)

App files get a block SKILL FINDINGS on AGENT RULES (PROJECT) and a row for it in the RULES read table (references/skill-findings.md, "Adding the block to a file that has none").

## 2.0 (2026-11-14)

App files get the pages AGENT BRIEF (PROJECT) with block BRIEF and AGENT SITEMAP (PROJECT) with block SITEMAP, both listed in the RULES read table.

## 1.1 (2026-11-10)

Agent pages are spec blocks. App files: RULES, FLOWS, MAPPING, FINDINGS, CHANGELOG, a "What to read, and when" table in RULES, and the stamp line.
