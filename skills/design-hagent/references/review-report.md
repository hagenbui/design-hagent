# Report format

Part of the design review (the review-ux skill). Read when you write the review result. The review-ux skill still applies.

Write the report in the language the designer picked (review-ux, step 1), and use the labels of that language below, English or Vietnamese.

## Each issue

- Screen / Màn hình: name and node link (one issue lists every screen it affects, group issues on a shared part)
- Rule / Quy tắc: rule id and title, with its source link from references/review-rules.md
- Evidence / Bằng chứng: what you saw or measured (values, units, screenshot area)
- Impact / Ảnh hưởng: what goes wrong for the user
- Severity / Mức độ: P1 blocks a task, hides cost or fails a measurable minimum; P2 slows or confuses; P3 polish
- Confidence / Độ tin cậy: high, medium, low / cao, trung bình, thấp
- Fix / Cách sửa: one concrete fix, named in the system's terms (which part, token or text style). Never a raw number when a token exists.

## Statuses per rule

pass / đạt, fail / không đạt, needs verification / cần kiểm tra (say what is missing), not applicable / không áp dụng (say why). Every rule in scope ends with one status. Never mark a rule you didn't look at.

## Order of the report

1. Summary / Tóm tắt: scope, platform, unit mapping, counts by P1 to P3, top three issues.
2. Issues / Vấn đề, grouped by priority.
3. UX suggestions / Góp ý UX (taste, not failures).
4. Not checked / Chưa kiểm tra được: rules left as needs verification and what would settle them.
5. Questions / Câu hỏi: clashes between a review rule and a file rule, for the designer.

## HTML report (the default output)

Every review ends in one HTML page: each screen's screenshot with numbered dots on the issues, the issues listed beside it with the same numbers, and filters for New, Still open and Solved. A script builds it from a small JSON file, so never write or read the HTML yourself.

1. **Folder.** `~/Design Reviews/<app short name>/`, one folder per app, never inside a repo (screens are confidential). Earlier reports in that folder are what New and Solved are measured against, so always reuse it.
2. **Screenshots: one call per section, not per screen.** Every tool call may need the designer's click (orgs that only allow once), so take one `get_screenshot` of the section that holds the screens, with `contentsOnly: true` and `maxDimension` about 0.85 times the section's longer side (so a 375 wide screen comes out near 320 px; at most 16384, and split a bigger section into two sheets). Then `curl -fsSL -o "<folder>/img/sheet-<n>.png" "<image_url>"`. Note the response's `width`, `height` (pixels) and `original_width`, `original_height` (Figma units): they go in the sheet entry, and the script uses them to remove the margin Figma adds around a section. In the same layer-data call as step 3, read each screen's position in the section: its absolute x and y minus the section's. Never ask for base64. A single screen with no section may use its own screenshot (`img/<node id with : as ->.png`, `maxDimension: 812`).
3. **Boxes.** For each issue, the node's bounds relative to its screen in Figma units: `[x, y, w, h]`, where x and y are the node's absolute position minus the screen's. Read them with the layer data in step 5 of review-ux. Use the node on the screen itself (an instance, not an id nested inside one), so the same issue keeps its key next time. A flow issue gets the box on the screen where it shows.
4. **JSON.** Write `<folder>/review.json`:

```
{"app": "Short name", "date": "YYYY-MM-DD", "language": "en or vi", "scope": "what was reviewed",
 "sheets": [{"id": "1", "size": [10360, 5860], "px": [8800, 5007]}],
 "screens": [{"id": "1:2", "name": "1.1 Splash", "size": [375, 812], "sheet": "1", "at": [1390, 360]}],
 "issues": [{"rule": "DR-025", "title": "Touch target size", "severity": "P1", "screen": "1:2", "node": "1:5",
   "box": [236, 160, 24, 28], "evidence": "...", "impact": "...", "fix": "...", "confidence": "high"}]}
```

   A sheet's `size` is `original_width`, `original_height` and `px` is `width`, `height` from the screenshot response; its image is `img/sheet-<id>.png` unless `image` says otherwise. A screen's `at` is its position in the sheet in Figma units; a screen without `sheet` uses its own image. `severity` is exactly P1, P2, P3 or UX (UX for suggestions). `size` is the screen frame in Figma units; if content spills past the frame edge, the screenshot is larger and dots drift, so note it. A file rule is named like "App 2.7". Optional: `title`, screen `name`, screen `image` (a PNG path when it isn't img/<id>.png), and `box` (without it the issue shows in the list only). Issue `type`: a short category in the report's language, such as Contrast, Permissions, Paywall, De-slop, Monetize (maybe intended) or Suggested direction; the page then gets a Type filter row next to Status and Priority, and the filters combine. Give every issue a type when any has one, from a short list of about 5 to 8. Screen `group` puts a heading above the first screen of each run of screens with that group (for example the current screens, then a suggested direction), and screen `intro` adds a line under the screen name. Top-level `not_checked` and `questions` (lists of strings, in the report's language) close the page with the Not checked and Questions parts of the report order above: what stayed "cần kiểm tra" and what would settle it, and clashes or open points for the designer. Always fill them: without them a reader can't tell what the review skipped. Issue `skipped` ({"by": "PO", "reason": "...", "date": "YYYY-MM-DD"}) marks an issue the PO confirmed is not needed or not a bug: it shows faded with the reason, leaves the New and Still open counts, and the next review carries it forward on the same rule and node, so it never comes back as New. The page has a Skip button on each card (asks for an optional reason, kept in that browser) and an Export skips button that downloads the list; when the designer sends that file, copy each entry's `skipped` onto the matching issue (by `key`, rule|node) before you build the next report. A screen wider than tall (a board or mockup) shows its image across the full width with its issues below. The date is YYYY-MM-DD. Bad input stops the script with a message: fix the JSON and run it again.
5. **Build.** `python3 -I <the design-hagent skill folder>/scripts/review_html.py "<folder>/review.json"`. It prints the path of `review-<date>.html`, with the images inside. Each issue is marked New or Still open (same rule and node as last time); issues from the last report on screens in this scope that are gone are marked Solved; issues on screens outside this scope are carried forward as not rechecked, never as solved, and are compared again the next time those screens are in scope. A second run on the same day replaces that day's page and still compares with the earlier one. A new review of an updated design on the same day sets top-level `round` (2, 3 ...): the page becomes review-<date>-<round>.html and compares with the round before it. Screens removed from the design stay in `screens` with their old image and a name that says so, so their issues read Solved.
6. **Hand over.** Give the designer the path and the chat summary (counts, top three, what is new and solved).

## Mapping to the system's findings

When the designer asks to log results in Figma:
- A gap in a base part (for example Button md under 48 dp) goes to the base AUDIT or ROADMAP as D (defect) or a new roadmap item, with the rule id.
- A pattern worth a rule goes in as P, a clash or open point as Q.
- A gap in one app goes in that file's FINDINGS as a T item.
- A lesson about how agents review goes in SKILL FINDINGS (see references/skill-findings.md).
