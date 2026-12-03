---
name: hagent-built
description: Turn a flow of app screens (Figma frames, or any screen images) into an Android APK prototype to install on a real phone and feel it - screen transitions, haptics, sounds, press states and Lottie animations - in minutes, with no backend, components or app code. Use when the user wants to try a flow on an Android phone, preview the feel, haptics or sounds of a design, test a paywall, onboarding or reward moment on a device, or asks for a prototype APK, including in Vietnamese (làm APK thử, prototype Android, test haptic).
---

# hagent-built

Screens are images; the APK adds what a Figma prototype cannot: real Android haptics, sounds, and the feel of transitions on a phone in the hand.

```
Figma frames → screens/*.png + flow.json → node build.mjs --install → APK on the phone (seconds)
```

The APK is a full-screen player: one WebView shows the screens, Java adds haptics (`VibrationEffect`, `performHapticFeedback`), low-latency sounds (`SoundPool`) and the back key. `scripts/build.mjs` builds it straight from the Android SDK build tools (aapt2, javac, d8, apksigner): no Gradle, no Android project, about 4 seconds.

Needs: a Mac (the build uses macOS `sips`), Android Studio installed (its SDK, build tools and Java), and a real Android phone. The emulator cannot vibrate, so it cannot test the point of this skill.

## 1. Get the flow

Ask only what you cannot find: which frames (a Figma link to the page, section or first frame), and, if the frames have no prototype connections, the order and what each tap does.

If the file belongs to the design-hagent system, load design-hagent first (its hook requires it). This skill only reads Figma; never edit the file for it.

Read the frames and their prototype connections in one read-only `use_figma` script: for each top-level frame, its id, name, size, `clipsContent` and `overflowDirection`; for every node inside with `reactions`, its box relative to the frame (`absoluteBoundingBox` minus the frame's) and each reaction's `trigger` and `actions[]` (not the old singular `action`). Map them:

| Figma | flow.json |
|---|---|
| trigger `ON_CLICK` | a hotspot with that box |
| trigger `AFTER_TIMEOUT` | `after: { ms }` on the frame. Check the unit of `timeout` and write milliseconds |
| action `NODE`, navigation `NAVIGATE` | `to`: the destination frame |
| navigation `OVERLAY` | `to` an overlay screen. On the overlay frame, `overlayPositionType` `BOTTOM_CENTER` → `"bottom"`, any other → `"center"`; `overlayBackground` color → `scrim` |
| `BACK`, `CLOSE` | `"to": "back"` |
| `transition: null` (Instant) | `none` |
| `DISSOLVE` | `fade` |
| `MOVE_IN`, `PUSH`, `SLIDE_IN` with `direction: "LEFT"` (comes in from the right) | `push` |
| the same with `direction: "UP"` (comes in from the bottom) | `sheet` |
| any other direction, `MOVE_OUT`, `SLIDE_OUT` | the closest of `push`, `sheet`, `fade`; say which |
| `SMART_ANIMATE` | `fade`, and tell the user Smart Animate is not played |
| `transition.duration` (seconds) | `duration` in ms |

Not played, so list them for the user: other triggers (`ON_PRESS`, `ON_DRAG`, hover, key), `SWAP`, `CHANGE_TO` (variants), `SCROLL_TO`, URLs.

A frame that scrolls in Figma (`overflowDirection` `VERTICAL`, content taller than the frame) exports clipped to the phone height. Ask the designer for a tall copy of that frame (height = its content), or, with their OK, make a temporary unclipped duplicate, export it and delete it. Fixed headers and bottom bars then sit in the middle of the image and scroll with it: say so.

Export every frame at 3x with `get_screenshot` (`maxDimension` = 3 × the frame's longer side, `contentsOnly: true`) and save it with the curl command it gives to `proto/<flow-slug>/screens/<frame-slug>.png` in the user's project. An overlay frame is exported alone (just the sheet or dialog); the player draws the dim behind it. Screens that are images from elsewhere work too: put them in `screens/` and write the hotspots by hand.

## 2. Add the feel

Write `proto/<flow-slug>/flow.json`. Unless the user said otherwise, give each interaction a feel that matches what it does, and say they are your picks:

| Interaction | haptic | sound |
|---|---|---|
| primary button, next | `click` | `tap` |
| secondary, back, list row | `tick` | none |
| toggle, checkbox | `toggle_on` / `toggle_off` | `toggle` |
| open a sheet | none | `pop` |
| success, purchase done | `confirm` | `success` |
| error, blocked action | `reject` | `error` |
| reward, celebration | `[["slow_rise", 0.5, 0], ["click", 1, 40]]` | `reward` |

Restraint is part of the feel: not every tap gets a sound. Most apps play none on plain navigation, and haptics belong on moments of commitment, not on scrolling or reading.

```json
{
  "name": "Paywall v2",
  "width": 390,
  "start": "splash",
  "transition": "push",
  "screens": {
    "splash":  { "image": "screens/splash.png", "after": { "ms": 1200, "to": "home", "transition": "fade" } },
    "home":    { "image": "screens/home.png",
                 "hotspots": [{ "rect": [24, 744, 342, 56], "to": "reward", "haptic": "click", "sound": "tap" }] },
    "reward":  { "image": "screens/reward.png", "overlay": { "position": "bottom" },
                 "enter": { "haptic": [["slow_rise", 0.5, 0], ["click", 1, 40]], "sound": "reward" },
                 "lottie": [{ "src": "anim/reward-claim.json", "rect": [135, 36, 120, 120] }],
                 "hotspots": [{ "rect": [24, 300, 342, 56], "to": "back", "haptic": "confirm" }] }
  }
}
```

- `name` becomes the app name on the phone, and its package (`com.hagent.built.<slug>`), so prototypes with different names sit side by side.
- `width`: the frames' width in Figma. Every `rect` is `[x, y, width, height]` in Figma units from the top-left of its frame.
- The player fits the whole frame on the screen (width and height), so a bottom button is never below the fold on a short phone or behind a browser's toolbar; leftover strips take the screen's edge colour. `height` sets the frame height when it is not the shortest full screen (default). Screens taller than the frame scroll at the same scale.
- Screens taller than the phone scroll. Tapping where there is no hotspot flashes the hotspots, as in Figma.
- `background`: the color around a screen (behind a short image), default black.
- `transition`: `push` (from the right), `sheet` (from the bottom), `fade`, `none`; default for the flow, per hotspot or per `after`. `duration` overrides the default (push 300 ms, sheet 350, fade 220).
- `overlay`: `{ "position": "bottom" | "center", "scrim": "rgba(0,0,0,.45)" }`. The screen below stays visible; tapping the dim goes back. Going on from an overlay keeps it underneath, so back returns to it (Figma closes it).
- A hotspot without `to` only plays its haptic and sound: use it to try a feel on the spot.
- `enter`: haptic and sound when the screen appears. `after`: go on by itself `ms` after the screen has arrived. It replaces its screen, as a splash or loading screen does in a real app, so back skips it.
- `lottie`: Lottie JSON files (from lottie-hagent or anywhere) played over the screen at `rect`; `loop` to loop. They replay when you come back to the screen.

Haptics (Android 10+; the ones marked 11+ or 12+ need that version and good hardware such as a Pixel or a recent Samsung flagship):

| Name | Feels like |
|---|---|
| `tick`, `click`, `heavy`, `double` | predefined effects: light, standard, strong, two clicks |
| `confirm`, `reject` (11+) | the system's success and error feedback |
| `long_press`, `keyboard`, `clock_tick`, `gesture_start`, `gesture_end` (11+), `toggle_on`, `toggle_off` (14+) | system feedback a real app gets from a View; plays nothing when the phone's "touch feedback" setting is off |
| `rise`, `slow_rise`, `fall` (11+), `thud`, `spin`, `low_tick` (12+) | composition primitives, the expressive ones |
| `[["click", 1, 0], ["thud", 0.6, 80]]` | a composition: primitive, strength 0–1, delay in ms before it |
| `buzz:40` | a plain vibration of 40 ms (what cheap phones can do) |

When the phone cannot play one (too old an Android, or the vibrator lacks the primitive), it plays a basic click and shows a toast once, so the user knows the feel is not the real one. The system feedback above is the exception: with touch feedback off it is silent, as in any app.

Sounds: `tap`, `pop`, `toggle`, `success`, `error`, `whoosh`, `reward` come with the player (synthesized, free to use). For the app's own, put `.wav`, `.ogg` or `.mp3` files in `proto/<flow-slug>/sounds/`; the file name is the sound name and replaces a default of the same name. Only use sounds the user owns or has a license for. They play at media volume.

## 3. Build and install

```bash
node "${CLAUDE_SKILL_DIR}/scripts/build.mjs" proto/<flow-slug> --install
```

It prints JSON. It writes to `proto/<flow-slug>/build/` and refuses a `build/` folder it did not make. Exit 1 lists `problems` (a link to a missing screen, an unknown haptic, a missing image): fix them and build again. `warnings` are worth reading (screens nobody can reach, blurry exports, a hotspot outside its screen). With a phone connected it installs and opens the app; `device` names the phone. Without one, the result says so and the APK is at `apk`.

Look before you hand it over: serve `build/assets` (`python3 -m http.server -d proto/<flow-slug>/build/assets 8765`) and open `player.html` in the browser pane. The same player runs there, with a chip that names each haptic and sound instead of playing it. The pane shows a `file://` page as a static snapshot, so it must be served. Walk the flow once.

To share it, add `--publish`: it uploads the web player and the APK to the user's prototype host (below) as the next version and prints `published` (the link, always the live version), `apk_url` (open it on an Android phone to install), `version` and `version_url` (this exact version). Each flow keeps the same random link on every publish (stored in `proto/<flow-slug>/.hagent-built-publish`; keep that file out of git). The server comes from `~/.config/hagent-built/publish.json` on the Mac, `{ "ssh": "<host alias>", "dir": "<host folder>/site", "url": "https://<address>" }`, never from this repo; without that file, say what it needs and stop. Publishing puts a confidential design online: do it only when the user asks. A new prototype is **private** (only the admin, logged in, can open it); the owner makes it **public** (anyone with the link, no login) in the admin page, never the agent. The result's `access` says which. A prototype deleted in the admin page comes back, with the same link, if its folder is published again. The web link shows the flow and its transitions on any phone or laptop; the haptics and sounds that matter are in the APK. On a laptop the prototype page shows a share panel beside the phone (name, QR for the web link or the APK, Copy, Download QR) so a viewer can scan it onto their phone; on a phone or in the APK the panel is hidden. The tab title is the prototype's name. On a phone browser it plays like an app: a "Tap to start" screen first (sound and vibration need one tap; Android also goes fullscreen), the phone's back gesture goes back a screen, and Add to Home Screen gives a fullscreen app with the prototype's name and an icon cut from the middle of the first screen. Haptics on the web are coarser than in the APK: Android browsers play a vibration pattern per haptic name (no strength control), and iPhone Safari, which has no vibration API, plays one light system tap per haptic (a hidden switch toggle; iOS 18 and later). For the real feel, use the APK.

### Prototype host and admin page

`host/` is the server side, on one address: Caddy serves the prototypes (no folder listing, noindex) and `proto-admin` is the admin page at `<address>/admin/`. Prototype pages get a strict policy (no fetch or XHR, forms or frames) and the admin refuses frames and opens in its own window group, so a script inside a prototype cannot read or act on the admin; tested with a hostile page. Do not sandbox prototype pages instead: Cloudflare Access then does not send its cookie for the page's own files and the player breaks. The admin page is where the owner lists prototypes, renames them, sets each one private or public, makes any version live (roll back) and deletes versions or whole prototypes (kept 30 days in the server's trash, never served). **Share** on a prototype opens a sheet with a QR code and the link (web link, or the APK for Android phones), Copy, the device's share menu where there is one, and a QR download (PNG) for chat or slides. The QR encoder (`host/app/admin/qr.js`) is our own; a change to it must be checked again by decoding codes with a real reader, as its test explains. Login is a password plus a 6-digit authenticator code. Tries are limited per client and in total, and every change is checked against the page's own origin and a per-session token. `host/app/test.mjs` covers it (`node --test host/app/test.mjs`).

Set up once on a Linux server with Docker, then the owner's steps:
1. Copy `host/compose.yaml`, `host/Caddyfile` and `host/app/` (without `test.mjs`) to a folder on the server; create `site/www`, `site/data`, `site/trash` and `secrets` (`chmod 700`), owned by uid 1000, and a `.env` with `PUBLIC_ORIGIN=https://<address>`. Check the Caddyfile with `caddy validate` before a restart (a bad one takes every prototype offline), then `docker compose up -d`. It listens on `127.0.0.1:8460` only.
2. Put it online through a Cloudflare tunnel (`<address>` → `http://localhost:8460`). Caddy asks the admin service before serving any prototype file (`forward_auth`), so private prototypes need the admin login and public ones open freely. An optional Cloudflare Access application on the `/admin` path only adds a second login in front of the admin; one on the whole address would also lock public prototypes.
3. The owner sets the admin password themselves; never type or see it for them: `ssh -t <host> docker exec -it proto-admin node /app/server.mjs set-password`. It shows an authenticator key to add to their app and asks for a code to confirm. Running it again changes the password and logs out every session.

Phone setup, first time (tell the user when no device is found):
- Settings > About phone > tap Build number 7 times; then Developer options > USB debugging on. Plug in and accept the prompt on the phone.
- Or Wi-Fi: Developer options > Wireless debugging > Pair device with pairing code, then `adb pair <ip:port>` and `adb connect <ip:port>`.
- To send it to a teammate: share the `.apk`; they allow installing from that app when Android asks. It is debug-signed, for testing only.

`adb logcat -s hagent-built` shows what the phone's vibrator supports, and any player error (a broken Lottie, say), which also shows as a toast on the phone.

## 4. Hand over

Show the user a table of what they will feel, so they can change it in words:

| Screen | Tap | Goes to | Transition | Haptic | Sound |
|---|---|---|---|---|---|

Say which feels you picked, which Figma interactions were not played, and that a phone's haptics vary by maker: feel it on the phones the app's users have. Changes are a flow.json edit and a 4-second rebuild.

## Not played

Screens are pictures: no typing, keyboard, real scrolling lists inside a fixed header, swipe gestures, carousels, Smart Animate or variant changes. Portrait only. When the user needs those, the flow needs real UI, which this skill does not build.
