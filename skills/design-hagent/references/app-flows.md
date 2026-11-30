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

## Permissions (iOS only)

This rule applies to any flow that asks for a permission. It is not one of the standard flows above. No custom permission ask: the system alert is the only place where people choose Allow or Don't Allow. Android is not covered by this rule.
- Flow: the action that needs the permission (tap Scan, tap Add photo) links straight to the system alert, for example "Scan · Dialog" then "Allow" to the feature and "Don't Allow" to the denied state. Ask at that action, not in onboarding, unless the app can't start without it.
- No custom screen, sheet, dialog or tooltip that asks for or leads into the permission, whatever its button says (Allow, Continue, Next, Open Settings). No picture of the alert, no reward for allowing, no arrow pointing at its buttons.
- The alert is system UI: draw it only as a labeled mock, with no app styling and the system's own buttons.
- Why we ask: one short, specific sentence in the alert's purpose string, written in the UX COPY block. Notifications have no purpose string, so ask right after an action that makes the reason obvious.
- Denied state (only after the system alert was answered Don't Allow, or access was turned off in Settings): the feature's screen says what is unavailable, offers another way when there is one (type it in, pick a file), and may have Open Settings. It is never shown before the first system alert.
- Exception: a consent screen required by law (for example GDPR or parental consent). It asks for that consent, not for the device permission, and the designer confirms it.

Why: Apple rejects custom screens that look like the request or steer the choice (App Review Guideline 5.1.1 (iv), HIG Privacy). The HIG still allows one neutral "Continue" screen before the alert; this rule is stricter on purpose, so it is never a review risk. Source: designer, 2026-11-30, after an app was rejected for it.
