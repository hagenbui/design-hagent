---
name: "start-app"
description: "Step skill of design-hagent for Hagen's mobile design system in Figma: start a new app or set its direction. Use for a new app from a brief, the market scan and style directions, the look (style, signature, typeface, palette, Light and Dark values, art, image prompts), the sitemap and the standard flows, forking the base, changing an app's look, and updating an app from a newer base. Load design-hagent first."
---

# Start an app

Step skill of design-hagent. Load design-hagent first: its core (files, approval loop, claims, agent blocks) applies to everything here. Paths below (references/, rules/, scripts/, MIGRATIONS.md) are in the design-hagent skill folder, next to this skill's folder (`../design-hagent/`). Read only what the task needs.

| Task | Read |
|---|---|
| start a new app, or work through one of its stages | references/new-app.md |
| fork the base, change an app's look, update an app from the base | references/fork.md |
| a style or signature, a typeface, art, a moment screen | references/identity.md |
| a palette, Light or Dark values | references/color.md |
| the sitemap, the standard flows every app has | references/app-flows.md |
| where an app rule goes (LOOK, Settings, BRIEF) | references/app-rules.md |
| an app file with no RULES block | references/new-app.md |
| any work in a wrap app | references/legacy-wraps.md |

- Five stages in order: context, sitemap, visual exploration, wireframe, build (references/new-app.md). Each ends with the designer's OK, and the next does not start before it.
- In the sitemap, plan where ads and upsells fire (the draw-screens skill, Always true on screens).
- Never invent what the PO knows: mark it "to confirm" and ask.
- Art comes only from the OpenAI image generation connector, with the app's approved style block. If it can't do the job, stop and ask (references/identity.md, Images and art).
- Screens come next: the draw-screens skill. Before you say a stage is done: the done check (references/done-check.md).
