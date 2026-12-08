---
name: "draw-screens"
description: "Step skill of design-hagent for Hagen's mobile design system in Figma: draw or change an app's screens and flows from the components that exist. Use for screens, modals, dialogs, sheets, onboarding, paywall, empty states, ad slots, flows pages and their arrows, edge cases, permissions, worst-case content, motion, toasts and other feedback, and picking the right component for a job. Load design-hagent first."
---

# Draw screens

Step skill of design-hagent. Load design-hagent first: its core (files, approval loop, claims, agent blocks) applies to everything here. Paths below (references/, rules/, scripts/, MIGRATIONS.md) are in the design-hagent skill folder, next to this skill's folder (`../design-hagent/`). Read only what the task needs.

| Task | Read |
|---|---|
| draw or change a screen or a modal | rules/layout.md, rules/type.md, "Using parts" in rules/parts.md |
| onboarding, a dialog or sheet, an empty state, an ad slot | that section of rules/patterns.md |
| pick a part for a screen, a button group | references/choosing-parts.md |
| draw, move or link screens on a flows page | references/flows.md |
| a standard flow, a permission, finishing a feature section (edge cases, worst-case content) | references/app-flows.md |
| an animation, a transition, a toast, banner or undo, flow arrow labels | references/motion.md |
| art or a moment screen | references/identity.md |
| any work in a wrap app | references/legacy-wraps.md |

## Always true on screens

- Show, don't tell (7.13): pictures, icons, layout and state before text, within the app's Text level.
- No dead ends: every button, icon and link on a flows page ends in an arrow or a jump tag.
- Every case, not only the happy path: a feature section is finished only after the edge case pass in references/app-flows.md.
- No custom permission ask before a system alert (6.18, references/app-flows.md).
- Plan where ads and upsells fire: native ad between content blocks, bottom banner, rewarded "AD" marker in the button, paywall, limit-reached upsell, rating prompt.
- Use the mobile-app-ui-design skill for UX judgment. Its numbers never override the rules.
- Art comes only from the OpenAI image generation connector, with the app's approved style block. If it can't do the job, stop and ask (references/identity.md, Images and art).

Load `figma-generate-design` once when you first draw a screen. After every batch (one flow section), and before you say anything is done: the done check (references/done-check.md).
