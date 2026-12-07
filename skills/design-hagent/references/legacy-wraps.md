# Wrap apps (started before skill 4.0)

Part of the design-hagent skill. Read only when the file is a wrap app: it uses the base as a library and has a page App Components with App/ wraps (SKILL.md, Files). New apps are forks (references/fork.md) and never get wraps. A wrap app keeps this model until the designer asks to move it.

This text was in SKILL.md and the old wraps reference until 4.0 and is unchanged.

## Files

- Tier 2 (one per app): a file that uses the base as a library. It has its own page AGENT RULES (PROJECT) with spec blocks RULES, FLOWS, MAPPING, FINDINGS, SKILL FINDINGS, CHANGELOG and UX COPY, a page AGENT BRIEF (PROJECT) with the block BRIEF, a page AGENT SITEMAP (PROJECT) with the block SITEMAP, local Typography variables, 31 local text styles with base names, a local color collection App Color (modes Light and Dark, variables with the base Semantic names, plus the groups Highlight and Premium), and a page App Components.
  - New apps start from "Tier 2 Template", key snpHcKTKy0rzuFnC9h4570: a clean file with those pages, blocks and styles and neutral placeholder values. The designer duplicates it (file name menu > Duplicate) and sends the link of the copy. A file can't be duplicated from the API, and enabling the base library in a new file is also the designer's step.
  - The template's page App Components holds the wrap set: one App/ wrap per row of the base WRAP LIST, each a full set bound to the local App Color and text styles, so an app restyles them by changing variables. Rename App to the app's short name. They are listed in MAPPING with a Status (Checked or Not checked, see Core principle). Limits: shadow, elevation and focus colors stay on the base Effect variables (finding T2), so they don't follow the app's colors yet; they do follow the base Semantic mode, so a frame shown in Dark sets both collections to Dark. Rows still waiting for a base fix are listed in WRAP LIST and wrapped once the fix ships.

## Core principle: plain base, tier 2 flavor

- The base stays plain and app-agnostic. Its Inter typeface and its colors are placeholders.
- Each app's look (typeface, colors, shape, effects) lives only in its tier 2 file. Never put app themes or app modes into the base.
- The designer is on Figma Pro, so extended collections are not available. Base parts cannot pick up tier 2 variables on their own, so the flavor comes from tier 2 wraps.
- Mix model (tier 2 rule 1.1; its status is per app, so read rule 1.1 in the file's RULES block, and if it is still a draft there, follow it and say so): WRAP a base instance first, and restyle it with overrides only. FORK only when the structure must change, and log the reason. Make a part LOCAL only when the base has no match, and log it as a base candidate. Name app parts <App>/<Part> and start each description with "Wraps: base X", "Fork of: base X, because ..." or "Local, no base match".
- Style each wrap once: local text styles and the app color collection. Screens use only the wraps and need no per-screen overrides. When a state changes color (like a selected tab), give the wrap its own variants.
- FULL SET: a wrap mirrors every variant of its base part (every Style or Emphasis, Size, State and option such as Icon, Selected, Delete, Label, Scrollable), each one styled, so the designer can switch to any option inside the app look. Never wrap only the variants the current screens use. The only gaps are variants an app rule bans (for example Shadow On when the app has no shadows, Hover on touch apps); the description ends with "Left out on purpose: ... (reason)" or "Left out on purpose: none." A wrap may draw a state itself (Pressed by a lip) instead of using the base state; say so in the description. Destructive base parts become extra styles of the same wrap (Destructive, Destructive Secondary, Destructive Ghost; Danger on icon buttons).
- WRAP SET: every tier 2 file holds a wrap of every part in the base WRAP LIST, each a full set bound to App Color and the local text styles. A wrap no screen has used yet is "Not checked" in MAPPING: the first screen that uses it checks its full set against the app's style rules (shape, effects, signature) and marks it Checked with the date. Why: an app restyles by values only and agents never stop to build a wrap, while the status keeps an unseen wrap from passing as finished. Source: designer, 2026-11-28.
- If a token or style is missing, it goes into the base first (with approval), gets published, and is then mirrored in tier 2.
- Before making a new wrap, search the file for layers doing the same job or looking the same (same fill token, radius, label style), including plain base instances, and switch them in the same pass. A base part that looks identical to a wrap is drift.
- When a wrap looks wrong, trace it to its base part before you patch the wrap, and compare sibling families at the same size (a Button and an Icon Button of one size share a height). A fix made only in the app hides a base gap: log it as a T finding as well (SF-3).
- A wrap's description lists its nested base parts and says which ones can't follow the app colors yet (link the T item). Effect colors stay on the base for now.
- Colors by use: a fill binds bg-*, text and icons bind fg-*, an edge binds border-*, each to the App Color variable with the base name. Never a bg-* on text or an icon: it passes in Light and breaks in Dark (references/color.md, "Filling App Color").
- Before forking, write "base X can't do Y because Z" in the description and log a base candidate. If the reason is only a missing slot or property, propose that to the base first.
- At session end, mark forks and local parts with 0 uses as "unused, delete?" in the mapping table. Don't keep them silently. Wraps from the wrap set stay at 0 uses.

## Stamp

- **Tier 2 stamp**: a "Built on: base rules vX · skill Y · wrap list Z · checked date" line under the title of each app's RULES block.
- Base newer (the stamp says "base rules vX", the last one being v0.4.8; from skill 4.0 compare CHANGELOG.md of the skill instead): read what changed from the stamped version up, list the app parts it affects, tell the designer, and update the affected parts with approval. Then update the stamp.
- Wrap list newer: read the base WRAP LIST rows added or changed since the stamped list version, tell the designer which wraps are missing or short of variants, and build or extend them with approval ("Catching up the wrap list" below). Rows the app's brief rules out go under "Left out on purpose" in MAPPING. Then update the stamp.

## Building and extending wraps

- Building a wrap: import the base part by key (`importComponentSetByKeyAsync`), put an instance inside a new component, set `isExposedInstance = true` on it so its properties stay editable, then rebind its fills and strokes from base Semantic variables to the local App Color variable of the same name (bg-* on fills, fg-* on text and icons, border-* on edges; references/color.md, "Filling App Color"), and its text to the local text style of the same name. Look at the result in Light and Dark. Effect colors (shadow, elevation, focus) stay on the base Effect variables for now (finding T2). Restyling can make some nested node ids disappear ("node does not exist"): wrap each node in try and catch, and run a second pass on overlays. A base part with no properties (for example Floating Close Button) can't be exposed: wrap isExposedInstance in try and catch and say so in MAPPING.
- Extending a wrap to its full set: list the base set's variants, then for each missing one clone the closest styled wrap variant (same style and state), call swapComponent on its "Base (styling only)" instance to the target base variant, put back the fills and strokes saved before the swap, copy the padding and itemSpacing bindings from the new base main component (old size overrides survive a swap), and set text to the local style for the new size. Then sweep the whole set: every remote color variable to the App Color variable of the same name, every remote text style to the local one of the same name, and report what is left. Icons in a new size lose their color override because the icon node changes. A wrap that gains a property (Size, Label, Icon) needs every existing variant renamed to include it first; screen instances keep working.
- Catching up the wrap list (a tier 2 stamp older than the base WRAP LIST): for each row added or changed since the stamped list version, build the wrap (new row) or extend it to the new variants (changed row) with the two recipes above, in this file. Parts can't be copied between files, and the template is not a library, so every file builds its own. Set its MAPPING Status to Not checked, then move the stamp's wrap list version.

## Done check, wrap items (on top of references/done-check.md)

- every wrap used on a screen you touched is Checked in MAPPING; a Not checked one gets checked now (Core principle, WRAP SET)
- every WRAP LIST row the file's stamp covers has its App/ wrap, or a "Left out on purpose" line in MAPPING
- every wrap you touched covers its base part's full variant set, except what its description lists under "Left out on purpose" (compare the base set's variant properties with the wrap's)
- no fill or stroke on an app part is bound to a base color variable (effect colors are exempt until they are local, finding T2)
- each part you touched is looked at in Dark with App Color and the base Semantic collection both set to Dark on the frame
- every app part override has a reason in the MAPPING table (base 10.3)
- script checks 3, 8, 10 and 11 need APP_PREFIX set to the app's prefix ('App/' style)

## General rules that read differently here

- 1.2: app threads own only their app parts (wraps) and file base needs as ROADMAP items; never patch base parts from an app file.
- 7.2 to 7.6 in rules/type.md apply (local text styles with the base names).
