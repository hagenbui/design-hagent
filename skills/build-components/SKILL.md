---
name: "build-components"
description: "Step skill of design-hagent for Hagen's mobile design system in Figma: make or change the system itself. Use for components and variants, app parts, wraps and App Components, tokens, variables, modes, text styles, color roles, style switches (edge, shadow), part descriptions, component pages, and any work in the base file 'Design System Base'. Load design-hagent first."
---

# Build components

Step skill of design-hagent. Load design-hagent first: its core (files, approval loop, claims, agent blocks) applies to everything here. Paths below (references/, rules/, scripts/, MIGRATIONS.md) are in the design-hagent skill folder, next to this skill's folder (`../design-hagent/`). Read only what the task needs.

| Task | Read |
|---|---|
| build, change or describe a part | rules/parts.md, rules/layout.md, rules/type.md |
| a component page | "Component pages" in rules/parts.md, scripts/component-page.js |
| a color role, Light or Dark values | references/color.md |
| a part's Motion line, a custom animation style | references/motion.md |
| an app part in a fork app, an "App rule:" line | references/fork.md, references/app-rules.md |
| a wrap, App Components, the wrap list | references/legacy-wraps.md |

- Approval first (design-hagent, Approval loop): a token, variable, mode or text style added, renamed or deleted; a component's structure or variants; publishing; deleting a component.
- Base parts are changed in the base file only. An app that needs a change the base lacks: a FINDINGS T item, or an app part.
- A part that shows data gets the worst-case content pass before it is done (references/app-flows.md).
- Load `figma-generate-library` only when you build a part, a collection or a style.

After every batch (one set of parts), and before you say anything is done: the done check (references/done-check.md).

## Base work

- The base's agent pages: AGENT ROADMAP (blocks LOCKS, ROADMAP), AGENT PROGRESS (PROGRESS with its HANDOFF section, AUDIT, CHANGELOG), AGENT RULES (text node DONE CHECK SCRIPT, plus the frozen blocks). Hidden "_OLD ... text" nodes are never read or edited.
- Start: read the HANDOFF section of PROGRESS (offset and maxLines, not the whole block), and the LOCKS rows for the parts you will edit. Open ROADMAP, AUDIT or CHANGELOG only when the task needs them. To log, read the first 15 lines of CHANGELOG and add a line under today's date.
- Findings waiting for review go in the PROGRESS block (P pattern, D defect, Q question, each with a node link).
