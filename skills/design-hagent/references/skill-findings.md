# Skill findings: format and review

Part of the design-hagent skill. Read when you write, merge or review a skill finding. The boundaries in the check-work skill ("Skill findings") always apply: write only during authorized write work, never change the skill from a finding, and only the designer reviews or approves.

## When to collect and where to write

Moved from SKILL.md in 4.0, unchanged.

Each tier 2 file has a block SKILL FINDINGS on AGENT RULES (PROJECT): evidence about how agents work, kept for the designer to review. FINDINGS stays for base part gaps.
- Collect a finding when the designer corrects you, you repeat a mistake, an instruction misled you or was missing, a tool behaved in a way this skill doesn't warn about, a check was missing, or a base/app mismatch teaches a workflow lesson. One app's visual preference is an app rule, not a finding.
- Write only during write work you are authorized for, into an existing block. If the cause matches an open item, add an "Also seen" line to it instead of a new id.
- No block in the file: propose the finding in chat. Creating the block or adding its row to RULES is rules maintenance and needs its own OK. An OK to build a screen is not one.
- Read-only task: propose findings in chat and write nothing to Figma. In base work, propose lessons in chat too.
- A designer correction still becomes an app rule through the Approval loop. The finding records only the workflow lesson.
- Findings are evidence, not rules. Never change this skill from them. Only the designer moves an item to Reviewed, Approved or Rejected (an agent may reject a duplicate as merged).
- At session end, list the open SF ids (Status not Applied or Rejected) in your report. When you are authorized to write and the block exists, also update its Handoff section.
- Format, statuses, merging and the review steps: references/skill-findings.md.

## The block

Block SKILL FINDINGS on page AGENT RULES (PROJECT) of each tier 2 file. Find it with `page.findOne(n=>n.type==='SPEC_BLOCK'&&n.name==='SKILL FINDINGS')`. Its shape:

```
# SKILL FINDINGS (PROJECT): <App name>

<intro line>

## SF-1 · <short title>
- Seen: ...
...

## Handoff

<open SF ids and what each waits on>
```

Write findings in English, labels and text, since agents read them (SKILL.md, Languages). Older items written in Vietnamese stay as they are. Keep existing text when you restructure an item: move it into the fields, don't translate or shorten it.

## Entry format

```
## SF-<n> · <short title>
- Seen: <date> · <app> · session <id> · skill <x.y>
- Kind: correction | repeated mistake | instruction gap | tool pitfall | missing check | base/app mismatch
- Evidence: <Figma links> · observed: <what happened> · expected: <what should have> · rule: <ref, or none>
- Cause: Confirmed: <what you checked> / Hypothesis: <not yet checked>
- Rule existed: ignored <rule ref> | unclear <where> | none
- Lesson: <one sentence, the smallest reusable change>. Why: <one sentence>
- Status: Collected | Reviewed | Approved (<who>, <date>) | Applied | Rejected (<reason>)
- Tracks: App fix <none | open | done, evidence> · Base <none | open, roadmap id | done> · Skill <none | proposed | applied>
- Applied: skill <x.y> · <file and section> · verified by <evidence> · limits <what is not covered>
- Also seen: <date> · session <id> · <one line>
```

Leave out "Applied" until Status is Applied, and "Also seen" until it happens.

## Field rules

- Ids never get reused. Rejected items stay, with the reason.
- Status is about the lesson only. An agent writes Collected. The designer moves an item to Reviewed (seen it), Approved (promote it into the shared skill) or Rejected, and only in so many words: "looks fine" is not an approval, so ask. The one agent move is "Rejected (merged into SF-n)". Applied means the skill version with the lesson is committed and its CHANGELOG.md line is written.
- Open means Status is not Applied or Rejected.
- App fixes and base changes live in Tracks and never move Status. An approved design intent (for example "equal button heights") goes in the Base or App track, not as Status Approved.
- Cause: "Confirmed" only for what you checked in the file or in tool output. Everything else is "Hypothesis".
- Rule existed: "ignored" means the instruction was there and the agent didn't follow it. The fix is then a check, not a new rule.
- Lesson: the smallest change that would have prevented it, in this order of preference: a check in the DONE CHECK SCRIPT, a clearer instruction, a gotcha. A new rule comes last.
- One app's look (a lip, a color, a radius) is not a lesson. It is an app rule (references/app-rules.md).

## Merging duplicates

- Same root cause as an open item: add an "Also seen" line there. A different symptom of the same cause is still the same item.
- Two items turn out to share a cause: keep the older id, move the newer one's evidence into it, and mark the newer one "Rejected (merged into SF-n)".
- Before adding an item, read the block's headings (the `##` lines) and the Cause lines of open items.

## Review and promotion (the designer starts it)

1. The designer asks for a review. Read the SKILL FINDINGS block of each app file the request names. Never say an app was checked without reading its block.
2. Group items by cause across apps. Show each group in chat: the lesson, how many times it was seen and where, and the smallest change.
3. Wait for an explicit approval per item. Then change the skill, bump its version, add the CHANGELOG.md line (name the SF ids it came from), and add a MIGRATIONS.md entry when the format in the files changed.
4. In each app file where you have the rules maintenance OK, set Status Applied and fill in the Applied line. Without that OK, list in chat the ids still to update.

## Adding the block to a file that has none

Only with the designer's rules maintenance OK, and with a line in the file's RULES Claims.
1. `whoami`, check `specs_enabled`. On page AGENT RULES (PROJECT), `figma.spec.createOnCanvasAsync({ title: 'SKILL FINDINGS', content })`, placed clear of the other blocks. Read it back by name.
2. Content: the title line, the intro line below, an empty items part and a `## Handoff` section with "Không có mục mở."
3. Intro line: "Bằng chứng để cải thiện skill, không phải quy tắc. FINDINGS giữ thiếu sót của base. Trạng thái: Collected → Reviewed → Approved → Applied, hoặc Rejected. Chỉ designer duyệt. Định dạng: references/skill-findings.md trong skill."
4. If RULES still has a "What to read, and when" table (old form), add this row after the FINDINGS row: `| SKILL FINDINGS | Logging a designer correction, a repeated mistake or a tool pitfall; reviewing skill lessons; ending a write session with open items | Read-only work, or no lesson and no open item |`
5. Move the "Built on" stamp and add a "Changed since" line.
