# Design Hagent skill

Agent skill for working on the Design System Base Figma file and the app files made from it.

| Path | What it holds |
|---|---|
| `skills/design-hagent/SKILL.md` | The core: where rules are, what to read for a task, approval, versions |
| `skills/design-hagent/rules/` | The general design rules, the same for every app (layout, parts, type, patterns) |
| `skills/design-hagent/references/` | Guides read only when a task needs them (new app, fork, flows, color, review, done check, ...) |
| `skills/design-hagent/scripts/` | The done check script and its loader, the review report builder, the lint |
| `skills/design-hagent/MIGRATIONS.md` | What each skill version changes in a Figma file |
| `CHANGELOG.md` | Version history |
| `hooks/` | The skill-first and done check hooks, with their tests |

Branches: work happens on `dev`. `main` is what installs get, so a merge to `main` is a release.

This repo is also a plugin marketplace, so a push updates the skill for everyone who installed it as a plugin. The plugin has no version number on purpose: every pushed commit counts as a new version. The skill version line in SKILL.md stays the human-readable version.

## Install

This repo is public. The easiest install is the combined marketplace [hagenbui/hagent-skills](https://github.com/hagenbui/hagent-skills), which also lists storelisting-hagent: `/plugin marketplace add hagenbui/hagent-skills`, then `/plugin install design-hagent@hagent-skills`. The commands below install from this repo on its own.

- **Claude Code (once per person):** run `/plugin marketplace add hagenbui/design-hagent`, then `/plugin install design-hagent@design-hagent`. In `/plugin`, Marketplaces, turn on auto-update for design-hagent so new pushes arrive at startup.
- **Cowork and claude.ai (once per organization):** an owner adds this GitHub repo as a plugin marketplace in the organization's plugin settings and makes the plugin available or required for the team. It syncs from GitHub after each push.
- **Other agents:** `npx skills add hagenbui/design-hagent -g`. This path does not auto-update: run it again after each push.

## Update

1. Edit the skill on `dev`. Add a line to `CHANGELOG.md`, and an entry to `skills/design-hagent/MIGRATIONS.md` when the format in the Figma files changes. Bump the version line in SKILL.md only when the designer says so. Run the checks: `python3 skills/design-hagent/scripts/lint_skill.py`, `sh hooks/test-done-check-gate.sh`, `sh hooks/test-skill-first-gate.sh`.
2. Update the flow page `docs/skill-flow.html` so it matches the new skill: the version and date in the title strip and `SKILL`, and any step whose reads, actions, writes, stops or source changed. Republish it to the artifact "Skill design flow" (https://claude.ai/artifact/9P4QvSaYwYxN1byqzsm8Hg) and commit the file with the skill change. If nothing in the flow changed, still update the version and date.
3. Release: merge `dev` into `main` and push. Plugin installs pick it up on their next sync or session start.

## Works with

- `mobile-app-ui-design` (ceorkm/mobile-app-ui-design) for UX judgment. Its numbers never override the base rules.
- [hagent-built](https://github.com/hagenbui/hagent-built) (its own plugin, also in [hagenbui/hagent-skills](https://github.com/hagenbui/hagent-skills)): turns a flow of Figma frames into an Android APK prototype to feel on a real phone. It loads design-hagent first when the screens come from a file in this system.
