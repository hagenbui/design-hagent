# Two agents on one file

Part of the design-hagent skill. Read when the designer wants two agents working on one file. The claim rules in SKILL.md ("Working alongside other sessions") always apply.

- **Relay (one after another, safest).** Agent A claims, works, runs the done check, rewrites HANDOFF (what changed, node names, open items, what B should do next) and releases its claim. Agent B starts with "Start of a session" in SKILL.md (in the base: the build-components skill, Base work), so it picks up from HANDOFF. Only one claim line exists at a time.
- **Parallel (same time).** Before either starts, the designer splits the work by area: for example A owns flow sections 1 to 6, B owns 7 to 14. Shared parts and the rules page get one owner (usually A), and the other agent writes requests under that owner's claim instead of editing. Each agent logs its changelog lines in its own block, and the owner merges them at the end. If an agent needs something outside its claim, it stops and asks, and doesn't edit.
