---
name: "check-work"
description: "Step skill of design-hagent for Hagen's mobile design system in Figma: check and close work. Use for the done check, the end of a session (handoff), a stamp to move, an upgrade to a newer skill version, a cleanup of an app's RULES block or of the base, moving app rules to their homes, and for logging or reviewing a skill finding. Load design-hagent first."
---

# Check work

Step skill of design-hagent. Load design-hagent first: its core (files, approval loop, claims, agent blocks) applies to everything here. Paths below (references/, rules/, scripts/, MIGRATIONS.md) are in the design-hagent skill folder, next to this skill's folder (`../design-hagent/`). Read only what the task needs.

| Task | Read |
|---|---|
| before you say a batch is done, the end of a session | references/done-check.md, scripts/done-check-loader.js |
| a stamp older than the skill, an upgrade, a cleanup offer taken | MIGRATIONS.md |
| write, move or change an app rule, trim the RULES block | references/app-rules.md |
| update a fork app from the base | references/fork.md |
| a wrap app's stamp | references/legacy-wraps.md |
| a skill finding | references/skill-findings.md |

## Done check

Run it after every batch (one flow section, one set of parts, one rule reapply) and before you say anything is done: references/done-check.md. Never say "clean" without counts behind it.

Whether a screen works for people is the read-only review (the review-ux skill): offer it when a flow section is finished.

## Versions

- **Skill version**: top of the design-hagent skill file. Bump it only when the designer says so.
- **Base version**: a date, never a number, never asked of the designer. The base now: its newest CHANGELOG line. In a fork's stamp: the day it was forked.
- **App stamp**: one line under the title of the app's RULES block. Fork app: "Fork of: base YYYY-MM-DD · skill Y · checked date". Wrap app: "Built on: ...".

Compare the stamp with the skill version:
- Skill newer: apply what MIGRATIONS.md lists for the versions in between, with the OKs it asks for, then update the stamp. No OK: leave the stamp and say what is pending.
- Base newer: a fork app never checks, it updates only when the designer asks (references/fork.md, "Updating from the base"). Wrap app: references/legacy-wraps.md, Stamp.
- Stamp missing, or a fork's says "base vX": write it yourself and say so in one line. Fork day unknown: the oldest date in the app's CHANGELOG. No RULES block at all: references/new-app.md.
- Never move a stamp past a checklist item (done check, standard flows, language flow) the app doesn't meet. Ask the designer: add it, or rule it out in BRIEF.

**Offer a cleanup** once per session, in one line with your first report, without stopping the task: an app RULES in the old form or over its limit; in the base, the "Still to do" list in MIGRATIONS.md. On the OK, follow MIGRATIONS.md.

## Skill findings

When the designer corrects you, a mistake repeats, or an instruction or tool misled you, log a skill finding (references/skill-findings.md). Findings are evidence, not rules: never change a skill from them. At session end, list the open SF ids.
