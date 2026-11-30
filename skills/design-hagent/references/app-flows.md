# Standard app flows

Part of the design-hagent skill. Read when you write or check a sitemap, start or catch up an app, run the done check items for these flows, or draw a flow that asks for a permission. SKILL.md still applies.

Every app sitemap includes these flows unless the brief rules one out. Mark each "to confirm" when the brief doesn't say. Ask the designer for a reference build if one helps.
- Language: a first-run step after Splash and before Onboarding (Language Option list, device language preselected, Continue in the bottom bar, no Back), and a Settings Language row (current language as trailing text) that opens a list where the choice applies right away, with no Save.
- Settings Support group, in this order: Feedback, Rate App, Invite Friends, Privacy Policy, About the Developer, then the app version.
- Rate App: "Enjoying [app]?" (Love it / Not really), then a star dialog (Rate disabled until a star is picked). 1 to 3 stars or Not really go to Feedback. 4 to 5 stars open the system store review prompt (iOS App Store, Google Play in-app review), which is system UI and drawn only as a labeled mock. An automatic ask only at a happy moment, never on app open, and within store limits.
- Feedback: a sheet with a multi-line field (Send disabled while empty), typed state, Thank you dialog, and a send-failed case with no internet (Try again, Cancel, message kept).
- Invite Friends: the system share sheet, no custom screen.
- App update: Update available (soft, Later and Update, at most once per version) and Update required (blocking, Update now only, no Back or Close).
- No internet: a full-screen state with Try again and a retrying state, plus inline offline cases for actions that need the network.

## Permissions (Android and iOS)

This rule applies to any flow that asks for a permission. It is not one of the standard flows above. No custom permission ask on either platform: the system alert is the only place where people choose Allow or Don't Allow.
- Flow: the action that needs the permission (tap Scan, tap Add photo) links straight to the system alert, for example "Scan · Dialog" then "Allow" to the feature and "Don't Allow" to the denied state. Ask at that action, not in onboarding, unless the app can't start without it.
- No custom screen, sheet, dialog or tooltip that asks for or leads into the system alert, whatever its button says (Allow, Continue, Next, Turn on, Try again). No picture of the alert, no reward for allowing, no arrow pointing at its buttons.
- The alert is system UI: draw it only as a labeled mock per platform, with no app styling and the system's own buttons.
- Why we ask: on iOS one short, specific sentence in the alert's purpose string, written in the UX COPY block. Where the alert shows no reason (Android, iOS notifications), ask right after an action that makes the reason obvious.
- Denied, and the system can still ask (Android after the first Don't allow): no custom modal. Tapping the action again opens the system alert again. A screen that needs the permission may show what is unavailable and another way (type it in, pick a file), with no button that only asks again.
- Blocked modal, the only custom permission modal: shown only once the system will no longer prompt (iOS after Don't Allow or access turned off, Android after "don't ask again", or access Android grants only in Settings) and the person taps the action again. It says what is off and has Open Settings and Cancel. Never before the first system alert, and not right after Don't Allow.
- Exception: a screen required by law or store policy (for example GDPR, parental consent, or Google Play's prominent disclosure). The designer confirms it.

Why: Apple rejects custom screens that look like the request or steer the choice (App Review Guideline 5.1.1 (iv), HIG Privacy). The HIG still allows one neutral "Continue" screen before the alert, and Android allows a rationale; this rule is stricter on purpose, one flow for both platforms. Source: designer, 2026-11-30, after an app was rejected for it; widened to Android the same day.
