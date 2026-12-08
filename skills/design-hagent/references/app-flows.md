# Standard app flows

Part of the design-hagent skill. Read when you write or check a sitemap, start or catch up an app, run the done check items for these flows, draw a flow that asks for a permission, or finish any feature section (its edge case pass). SKILL.md still applies.

Every app sitemap includes these flows unless the brief rules one out. Mark each "to confirm" when the brief doesn't say. Ask the designer for a reference build if one helps.
- Language: a first-run step after Splash and before Onboarding (Language Option list, device language preselected, Continue in the bottom bar, no Back), and a Settings Language row (current language as trailing text) that opens a list where the choice applies right away, with no Save.
- Settings Support group, in this order: Feedback, Rate App, Invite Friends, Privacy Policy, About the Developer, then the app version.
- Rate App: "Enjoying [app]?" (Love it / Not really), then a star dialog (Rate disabled until a star is picked). 1 to 3 stars or Not really go to Feedback. 4 to 5 stars open the system store review prompt (iOS App Store, Google Play in-app review), which is system UI and drawn only as a labeled mock. An automatic ask only at a happy moment, never on app open, and within store limits.
- Feedback: a sheet with a multi-line field (Send disabled while empty), typed state, Thank you dialog, and a send-failed case with no internet (Try again, Cancel, message kept).
- Invite Friends: the system share sheet, no custom screen.
- App update: Update available (soft, Later and Update, at most once per version) and Update required (blocking, Update now only, no Back or Close).
- No internet: a full-screen state with Try again and a retrying state, plus inline offline cases for actions that need the network.

## Permissions (Android and iOS)

This is general rule 6.18 (review rule DR-123). It applies to any flow that asks for a permission. It is not one of the standard flows above. No custom permission ask on either platform: the system alert is the only place where people choose Allow or Don't Allow.
- Flow: the action that needs the permission (tap Scan, tap Add photo) links straight to the system alert, for example "Scan · Dialog" then "Allow" to the feature and "Don't Allow" to the denied state. Ask at that action, not in onboarding, unless the app can't start without it.
- No custom screen, sheet, dialog or tooltip that asks for or leads into the system alert, whatever its button says (Allow, Continue, Next, Turn on, Try again). No picture of the alert, no reward for allowing, no arrow pointing at its buttons.
- The alert is system UI: draw it only as a labeled mock per platform, with no app styling and the system's own buttons.
- Why we ask: on iOS one short, specific sentence in the alert's purpose string, written in the UX COPY block. Where the alert shows no reason (Android, iOS notifications), ask right after an action that makes the reason obvious.
- Denied, and the system can still ask (Android after the first Don't allow): no custom modal. Tapping the action again opens the system alert again. A screen that needs the permission may show what is unavailable and another way (type it in, pick a file), with no button that only asks again.
- Blocked modal, the only custom permission modal: shown only once the system will no longer prompt (iOS after Don't Allow or access turned off, Android after "don't ask again", or access Android grants only in Settings) and the person taps the action again. It says what is off and has Open Settings and Cancel. Never before the first system alert, and not right after Don't Allow.
- Exception: a screen required by law or store policy (for example GDPR, parental consent, or Google Play's prominent disclosure). The designer confirms it.

Why: Apple rejects custom screens that look like the request or steer the choice (App Review Guideline 5.1.1 (iv), HIG Privacy). The HIG still allows one neutral "Continue" screen before the alert, and Android allows a rationale; this rule is stricter on purpose, one flow for both platforms. Source: designer, 2026-11-30, after an app was rejected for it; widened to Android the same day.

## Edge cases (every feature)

Agents draw the happy path and stop, so a feature is not drawn until this pass is done. Before you call a feature section finished, go through the list below for every step in it. Each case that applies is either drawn as a case sub-section under the step it branches from (references/flows.md), or written as one line in the FLOWS block: "Covered by 1.4c" (drawn elsewhere) or "N/A: reason" (for example "N/A: works offline, nothing is sent"). A case is never left out silently. Shared cases, like the full-screen No internet state, are drawn once and reached by jump tags; each feature still links its own entry to them.

The list is for small IAA/IAP apps (a scanner, a cleaner, an AI photo or chat tool, a translator, a tracker): no accounts, one core task, money from ads, a paywall and free limits. Cases that belong to big products (sign-in, sync between devices, teams, carts) are left out; add one only when the brief has that feature.

Why: missing cases were the designer's most repeated correction (no internet, no permission, denied and revoked permission), and a developer who gets no drawing invents the screen. Source: designer, 2026-11-30.

Free limit and ads (any step with a limit, an AD marker or an ad slot):
- Before the limit: what is left is visible ("2 of 3 free today"), so the wall is no surprise.
- Limit reached: the person still sees their result or input, and the way on: a rewarded ad (only if the app uses them), the paywall, and when the limit resets. Never a dead end with no way to continue.
- Rewarded ad loading, not available (no ad, offline) and closed before the end: no reward, a calm line, the paywall still offered, the task not lost.
- Reward granted: the unlock is visible right away (the counter goes up, the locked item opens).
- Interstitial or app open ad fails to load: the task goes on at once. Nothing is drawn; write "N/A: ad failure is silent" in FLOWS.
- Premium: the same screens with no ads, AD markers, locks or upsells, and no empty gap where the ad slot was. Draw the premium variant of every screen that has one of these.

Paywall and purchase (every paywall and every entry to it):
- Prices loading and prices failed to load (offline, store not reachable): no blank or "$0.00" price, Try again, and Close still there.
- Purchase cancelled in the system sheet: back on the paywall, with no error.
- Purchase failed: an inline message on the paywall, the plan still selected, Try again.
- Purchase pending (Ask to Buy, a slow payment): say it is waiting; the app unlocks when it goes through.
- Purchase done: the paywall closes and the person lands back where they were, with the feature unlocked.
- Restore: restored (unlocked, a short confirmation) and nothing to restore (says so, keeps the paywall).
- Trial already used: the paywall shows the plan without trial wording.
- Subscription ended (expired, refunded, billing failed): premium items lock again, made content is kept, and the paywall can win the person back.

Processing (AI, scan, convert, upload: any step that sends or waits):
- Working: progress for long jobs (references/motion.md, Waits), and whether the person can leave and come back.
- Failed: what failed, Try again, and the free use or credit is not spent.
- Input rejected: no face found, too blurry, not a document, file too large or of the wrong type, content not allowed. Say what to change and offer a new photo or file.
- Busy or slow server: try again later, with the input kept.

Network:
- Offline at launch or when the feature opens: the full-screen No internet state, or the saved items with an offline banner when the app keeps them.
- Offline during an action (generate, send, buy): inline failure next to it, the input kept, Try again.
- Back online: the banner leaves and the screen recovers without a restart.

Permission (each permission a feature uses; the ask and the blocked modal follow Permissions above):
- Not asked yet: the action opens the system alert mock.
- Denied: the person tapped Don't Allow. The denied state offers another way when there is one (pick from Photos instead of the camera, type instead of speak) and Open Settings.
- Limited: Photos "Limit Access" (selected photos only), approximate location. The feature works with what it has and offers to add more photos.
- Revoked: allowed before, then turned off in Settings. The next time the feature opens it shows the denied state directly, with no alert, since iOS won't ask again. Draw where the person meets it, not only the first-run path.
- Restricted: blocked by Screen Time or a device profile. Say it is unavailable, with no Open Settings.
- Back from Settings: access now allowed, and the feature picks up where it was with no extra tap.
- Save to Photos: saving or exporting a result needs its own add-only access; draw saved and denied.
- Notifications off: a reminder or a "notify me when done" toggle shows that they are off, with Open Settings.
- Android: denied once (the next tap on the action opens the system alert again) and denied for good (the blocked modal with Open Settings) are two cases.

Content and input:
- Empty on first use (no scans, no history yet): one line, art and the main action.
- Nothing in the photo library, no results.
- Long, short, missing and translated content: Worst-case content, below.
- Invalid or missing input: inline error at the field (DR-059), and the main action disabled while required fields are empty.

Device:
- Storage full when saving, exporting or downloading.
- Interrupted (a call, the app sent to the background, the screen locked) during processing or editing: the draft or the job is kept on return.

Evidence, 2026-11-30, from Mobbin iOS screens: limit and rewarded ad (Forest "watch up to 3 ads daily", Brainly "10 of 10 free" with a meter, Fuse "5 free remaining" before the wall, Deepstash "0 tokens left"), processing (TikTok inline "Couldn't generate", Saturn "try again in a few minutes", Instacart and Google Arts & Culture rejecting the input and asking for a new photo), purchase (Upwork restored, foodpanda inline payment failure with the plan kept), permissions (the iOS Photos alert with Limit Access; Booking, Bird and PlayStation pairing the denied camera with manual entry). Mobbin holds few small IAA apps, so when the designer shares the team's past app files, add the cases they show here and log where each came from.

## Worst-case content (every part and screen that shows data)

Demo text is picked to look good, so the breaks ship. Part of the edge case pass, and of building a part that shows text or images from data: fill one temporary copy (of the screen, or a row of instances) with the worst value a real person could produce, a different break on each row, take a screenshot, fix the part (a change to its structure or variants: Approval loop), delete the copy, and write one FLOWS line ("Worst-case content: checked"). Never nonsense ("aaaa", Lorem ipsum): a believable value, or the limit the brief gives. Draft, added 2026-12-08 at the designer's request.
- Text: the longest real name or title, and a two-letter one; a string with no spaces (email, file name, link); the longest of the app's languages (labels run about 30% longer than English); Vietnamese stacked marks ("Thưởng thức ẩm thực") at the tightest line height; an emoji; the largest text size.
- Missing: an optional line or image is absent (no lone dash, no hole, rows still align); a photo that did not load.
- Numbers: 0, exactly 1 (plural), one that needs a separator (1,284), the largest (1M where the exact value does not matter), one that changes in place (tabular digits: references/identity.md, Premium finish).
- Lists: 0, 1, more than a screen, one item far taller than the rest, every status at once.
- Time: "just now"; a date instead of "340 days ago" once it is over a week old.
- Images: real photos, very wide, very tall, and transparent or dark art on the Dark background.
- Then each text gets one answer, set on the part: wrap (what people need in full: names, titles), cut at the end (secondary lines), cut in the middle (file names differ at the end; Figma only cuts at the end, so say it in the part description), a line limit (previews in cards), never cut (prices, counts, dates). A fixed-size avatar or icon never shrinks, and a trailing action never leaves the row.

Source: Emil Kowalski's skill break-ui and its worst-case catalog (github.com/emilkowalski/skills, MIT), rewritten for Figma screens.
