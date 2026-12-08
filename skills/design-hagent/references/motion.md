# Motion

Part of the design-hagent skill. Read when a task names an animation, a transition, a duration or an easing, a toast, banner, undo or other feedback, when you label flow arrows, or when you write the Motion line of a part description. SKILL.md still applies.

## Where the values live

- Motion values live in the base file, never in this skill. Look for the block MOTION on page AGENT RULES and the variable collection Motion (duration-* as Number, easing-* as String). If they exist, they win over everything below.
- Until they exist, motion is a proposal: board "Motion proposal board (2026-11-24)" on base page Design. Use its token names in notes and descriptions, mark them "pending", and never put raw milliseconds or curves into rules, parts or screens.
- Tier 2 files mirror the base Motion collection. An app never adds its own durations or easings; a gap goes to the base as a finding, like any missing token.

## Proposed scale (pending, Material 3 values)

| Token | Value | Use for |
|---|---|---|
| duration-xs | 100 ms | pressed feedback, state color change |
| duration-sm | 200 ms | selection controls, toast, fade; exit of dialog and sheet |
| duration-md | 300 ms | dialog and sheet enter, expand, content change in one screen |
| duration-lg | 500 ms | custom screen transitions, result screens; the maximum for UI |
| easing-standard | 0.2, 0, 0, 1 | moves that stay on screen; the default |
| easing-enter | 0.05, 0.7, 0.1, 1 | things entering the screen |
| easing-exit | 0.3, 0, 0.8, 0.15 | things leaving the screen, always one duration step shorter than enter |

Open question for the designer: Material 3 Expressive moved components to springs. The base keeps cubic curves until the designer decides.

## Transition types on flows

Every arrow and jump tag on a flows page names its trigger and its transition type, as "Trigger · Type" (for example "Start · Push"). Types:
- Push: one level deeper, with Back. Use the platform transition.
- Dialog: scrim fades, dialog fades and scales in.
- Sheet: bottom sheet slides up, scrim fades, drag down closes.
- Replace: the screen is swapped with no Back (onboarding done, splash). Cross-fade.
- Tab: bottom navigation tab change. Cross-fade only, no slide.
- None: instant change.

Prefer the iOS and Android system transitions. Motion tokens are for custom motion only.

## Draft rules to apply (pending in the base)

- Motion has a purpose: where you went, what changed, that a tap registered. How often people see it decides how much: many times a day (list rows, typing, a toggle) nothing beyond pressed feedback; now and then (dialog, sheet, toast) the standard motion; rare or first time (onboarding, a result, success, empty) is where the app's authored moment goes. (Apple HIG Motion)
- Nothing appears from nothing: a scale-in starts near full size with a fade. What leaves goes toward where it entered.
- Several things moving on one event: one leads (first, and the most movement), the rest follow with less or only fade, and a container that enters brings its content along, with no second stagger inside. Steps between items are short and uneven, the group is done within duration-md (duration-lg on a moment screen), and everything leaves together. No stagger on a list people open many times a day. Before any keyframe, list each element with its role and its start.
- Motion never carries meaning alone: the end state shows it in text, icon or state. (Apple HIG Motion)
- Reduce Motion (iOS) or Remove animations (Android): slides and scales become a duration-sm fade, or no motion. A rule, not a Figma mode.
- Never block input while motion plays; the person can tap or cancel. (Apple HIG Motion)
- Close controls on paywalls, ads and dialogs appear at once, with no delayed fade and no motion that moves the tap area.
- Haptics: system patterns only (notification success, warning, error; impact light, medium, heavy; selection), fired in the same moment as the visible change it belongs to and used sparingly: task success, picker and toggle ticks, before a destructive step, a light impact on snap points. Never on every tap or scroll, never the only signal. Name it on the flow arrow or the part's Motion line, "Done · Push · Success haptic". (Apple HIG Playing haptics)
- Custom gestures (system controls already do this) follow the finger from the first frame, keep momentum on release and can be caught again mid-way; a quick flick counts even over a short distance; past an edge the drag resists more and more instead of stopping dead. Bounce, where an app uses springs, only after a gesture that carried speed (a flick, a drag release), never on what a tap opened. Reversible swipe actions may fire mid-swipe, destructive ones only on release; sheets and popovers grow from the element that opened them.
- Waits: under 1 s nothing, 1 to 10 s a looping spinner or skeleton (linear), over 10 s progress and a Cancel. (NN/g response times)

## Feedback surfaces (draft, pending in the base)

Pick the surface by how much it matters and whether the person has to act. One result gets one surface, never a toast and a dialog for the same thing.

| Surface | Use for | Stays |
|---|---|---|
| Inline | field errors and validation, a row's or card's own state (Saved, Failed, Retry), next to what it is about | until fixed or replaced |
| Toast | a short, non-blocking result of what the person just did ("Saved", "Moved to Trash"), one line and at most one action | auto-dismisses, see below |
| Banner | a state of the screen or app that lasts (offline, sync paused, trial ends soon) | until resolved or dismissed, never auto-dismisses |
| Dialog | a decision the person must make before going on, or an action that cannot be undone | until answered |
| Result screen | the end of a main task (purchase, onboarding done, a scan result); often the app's authored motion moment | until the person moves on |

Toasts:
- Duration (approved by the designer 2026-11-28): about 4 s for text only, at least 10 s with an action. With a screen reader on, a toast with an action stays until dismissed, since the person may not reach it in time.
- One at a time: a new toast replaces the current one, no stacking.
- Placement: above bottom navigation, the keyboard and the keyboard-safe primary action; it never covers the control that triggered it or the item it is about.
- Motion: enters with duration-sm and easing-enter, leaves with easing-exit; with Reduce Motion it fades. The screen reader announces it without moving focus.
- Never for an error the person has to fix (inline), never for something critical or lasting (banner or dialog), never the only record of something important. No toast when the result is already visible on screen (review DR-058).
- Copy names the result in a few words, and the action is a verb ("Undo", "View"), never "OK" or "Dismiss".

Undo over confirm:
- A reversible destructive action (delete, archive, remove from a list) happens at once: the item leaves visibly and a toast offers Undo, which puts it back in the same place. No "Are you sure?" dialog.
- A confirm dialog only for what cannot be undone (permanent delete, cancel a subscription, send, pay); its button names the action ("Delete forever"), and a warning haptic comes before it.

On flows, name the feedback after the transition, as "Trigger · Type · Feedback" (for example "Delete · None · Toast with Undo", "Save · None · Inline Saved", "Done · Push · Success haptic"). A part that shows feedback says which surface in its Motion line.

## Building motion in Figma

- Load the figma-use-motion skill before any keyframe or animation style work. Motion and custom animation styles were available in the base file on 2026-11-24; if a call says "not a supported API", stop and tell the designer, never fall back silently.
- Reusable motion is a local custom animation style named Motion/<Part> <enter or exit> (for example Motion/Sheet enter), built from the approved tokens. Never keyframe each screen by hand when a style exists.
- Keyframes go on children, never on a top-level frame. A screenshot shows only the resting state; exporting video is slow, so check timing by reading the keyframes unless the designer asks for a video.
- Motion follows the Approval loop like any token, style or rule.

Sources: Material 3 motion specs (m3.material.io/styles/motion/overview/specs), Material 3 easing and duration tokens, Apple HIG Motion (developer.apple.com/design/human-interface-guidelines/motion), Apple HIG Playing haptics (developer.apple.com/design/human-interface-guidelines/playing-haptics), Rauno Freiberg "Invisible Details of Interaction Design" (rauno.me/craft/interaction-design), NN/g response time limits, Material 3 snackbar guidelines (m3.material.io/components/snackbar), Apple HIG Undo and redo, NN/g on confirmation dialogs and undo, Emil Kowalski's skills emil-design-eng, choreograph and apple-design (github.com/emilkowalski/skills, MIT: how often, groups, gestures; added 2026-12-08). Feedback surfaces drafted 2026-11-28 from the designer's request.
