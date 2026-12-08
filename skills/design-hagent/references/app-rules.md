# App rules: where they go

Part of the design-hagent skill. Read when you write, move or change an app rule, or set up or trim an app's RULES block. General rules are `rules/` in this skill. Every rule still goes through the approval loop in SKILL.md.

## One rule, one home

An app rule sits next to what it governs, so a session reads it only when it touches that thing.

| The rule is about | Home |
|---|---|
| one part, an icon size or weight included | that part's description: one line "App rule: ..." (rules/parts.md, Describing a part) |
| a color, size, radius, typeface, edge or shadow | the value or mode itself. When to use it goes in the variable's description ("Pro only") |
| a screen layout, or several parts together | block PATTERNS |
| a flow: onboarding, asks, order of screens | block FLOWS |
| wording, tone, names of features | block UX COPY |
| the look as a whole, art, image prompts | block LOOK |
| the whole app, with nothing to sit on: screen size, text level, languages, ads, notes language, Edge and Shadow modes | one line under Settings in RULES; product reasons in BRIEF |
| what this app changed from the base | MAPPING |
| a gap in the base | FINDINGS (T item), with a ROADMAP id in the base |
| how forks, parts or the process work | nowhere. The skill says it: never copy skill text into a file |

- One home only. Anywhere else, point to it by name.
- A rule keeps its "Why:" and its source (designer, date) in its home. In a description that is one line: "App rule: <rule>. Why: <reason>. (designer, 2026-12-08)". Name blocks and parts in it, never a rule number.
- A rule about several parts: PATTERNS, and each part's "App rule:" line points to it.
- No PATTERNS or LOOK block yet: propose it to the designer; until then the rule stays in RULES.
- Never copy a rule from another app. A trial app's rules are its own.
- A rule from a correction covers its class ("cards that float"), not the one screen and not everything. The designer changing by hand what you built is a correction too: propose it as the rule, unless it is one screen's content. No reason given: ask, never invent the "Why:".
- Read side: before you use or change a part or a variable, read its description (SKILL.md, Start of a session).

## The start card (block RULES)

Read in full every session, so it holds only what every session needs, 3,000 characters or less:

```
# RULES (PROJECT): <App>
**Fork of:** base YYYY-MM-DD · skill Y · checked date
## Claims
## Changed since
## Settings
## Pending
```

- Claims and Changed since: SKILL.md, Writing agent blocks. A "Changed since" line names where the rule is: "date · Button description · App rule added".
- Settings: one line each, value first, no reason ("Screen size: Android 360x800").
- Pending: drafts the designer has not approved, one line each with a pointer to the proposal.
- No read table and no notes on how to read blocks: the skill has them.

An app whose RULES still holds rule sections or a "What to read" table is in the old form: read it as before, limit 10,000, until its rules are moved (MIGRATIONS.md, 4.1). A new rule goes to its home in the table even there, so the block stops growing. Offer the move once per session (the check-work skill, Versions).
