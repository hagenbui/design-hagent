# New app: setup and process

Part of the design-hagent skill. Read when you start a new app, set up an app file that has no rules, or work through a stage of the new app process. SKILL.md still applies.

A new app is a fork: a duplicate of the base, set up with "Starting a fork app" in references/fork.md. The first section below is for wrap apps and older files only.

## Starting a tier 2 file with no rules (wrap apps and older files)

If an app file has no page AGENT RULES (PROJECT), or that page has no RULES block, set it up before any other work. Claim the rules page first. The order is: template, then the file's own preferences on top, then the designer's OK.

1. **Template.** A wrap app is a duplicate of the Tier 2 Template (references/legacy-wraps.md, Files). It already has the blocks RULES, FLOWS, MAPPING, FINDINGS, SKILL FINDINGS, CHANGELOG and UX COPY as skeletons, with the read guide table, Claims, Changed since, the mix model draft and empty Settings. Replace "App name" and set the stamp. If an older app file has no rules page, copy the block set and headings from the Tier 2 Template, never from the trial app. the trial app's rules (its typeface, colors, parts, flows, findings, Premium tone) stay in the trial app. Give each rule you take from the template the source "template, date".
2. **Read the file's preferences.** Without editing anything, scan what the designer already made: typefaces and sizes in use, fills, corner radius, spacing, repeated layers and their names, page and flow layout, and the app's language. Report counts with node links, not impressions.
3. **Tweak the template.** Write each preference as a pending line under the template rule it changes: "Pending: the file uses X (N nodes, link). Template says Y. Proposal: Z." A preference can change a template rule, never a base rule. Where the file breaks a base rule (raw values, detached parts), log it in FINDINGS instead.
4. **Approve.** Show the designer the pending list. Approved lines become rules with the source "designer, date". Rejected lines are removed.
5. **Finish.** Add the "Built on" stamp and a CHANGELOG line. Local Typography variables, text styles, the color collection and page App Components follow the approval loop as usual.

## New app process

Five stages, in this order. Each one ends with the designer's OK, and the next one does not start before it. Record each stage in the file. If a stage needs facts you don't have, ask. Never invent the PO's knowledge.

1. **Context.** Read what the designer and the PO give you (documents, links, Figma, Drive). Write the page AGENT BRIEF: goal, audience, platforms and languages, features, monetization, references, constraints, open questions. Mark every unknown "to confirm". Gate: the brief is confirmed.
2. **Sitemap.** Write the tree on the page AGENT SITEMAP: feature, then screen, then state, numbered the way FLOWS will be. Every sitemap includes a language flow unless the brief says the app is single-language: a first-run language step before onboarding, and a Language row in Settings that opens a language list. Mark it "to confirm" when the brief doesn't say. A visual tree below it or in FigJam is optional, and the outline stays the source. Gate: the sitemap is approved.
3. **Visual exploration.** Scan what apps in the same category look like, then explore two or three style directions that build on what works there and improve where it falls short, following "Stage 3: Visual exploration" below. Two gates: the market scan is confirmed (3a), then one direction is approved (3b), and only then written as rules and values.
4. **Wireframe.** Draw the sitemap screens in grayscale from base parts only, with the Illustration text box for art and Ad Slot for ads. The base is already plain, so it is the wireframe kit. Then write the parts needed list in MAPPING: base part used as is, missing (a FINDINGS T item), or an app part (references/fork.md, "Changing a part"). Gate: the parts list is approved.
5. **Build.** Set the stage 3 values first (references/fork.md, "Changing the look"), then build screens from the file's own parts, then the app parts from the stage 4 list, then polish: done check, reapply scan, states, copy, art, both screen sizes. Gate: each screen and each custom part.

Do not draw screens for stage 4 or 5 before stage 3 is approved. Stages 1 and 2 fill the BRIEF and SITEMAP pages added when the fork was set up.

## Stage 3: Visual exploration

Exploration starts from the market, not a blank page. First see what apps in the same category look like, what their users are used to and where they fall short (3a). Then draft directions that keep what works, improve the weak spots and stand apart from the shared look (3b). A direction is a whole look, not a palette: a typeface pairing, a palette, shape language and depth method, an art medium and the rest of the signature kit (references/identity.md), chosen to fit together. Only the approved direction becomes rules.

### 3a. Market scan

1. **Inputs.** From the BRIEF take the category, the main feature, competitors it names, audience, platforms, languages, three concrete mood words, one domain object, and any brand material (logo, color, typeface). Ask for what is missing (references/identity.md, "The signature kit"). Never invent a brand color, logo or typeface.
2. **Pick the apps and ask once.** Five to eight apps: the competitors the brief names first, then the top apps in the store category and for the main feature's search term, and at least two small IAA or IAP apps like this one, not only big brands. Ask the designer for competitor screenshots or the team's past app files too. Never sign in, subscribe or pay to see an app. Show the list and ask the designer once for the go-ahead to save to Mobbin, download the screens and add the page Market scan; that one OK covers steps 3 and 4.
3. **Collect the screens.** For each app, the same screen types where they exist, so the apps compare side by side: onboarding, the main feature, the result or signature moment, the paywall, and one functional screen (a list or Settings).
   - Mobbin (iOS and web, few small IAA apps): search with search_screens and search_flows. Save the picks to a private Mobbin collection named "<app name from the confirmed BRIEF> market scan", the source list the team can open.
   - Store listings, through the browser, for Android and apps Mobbin lacks. Store screenshots are marketing, not the real UI: mark them "store".
   - If Mobbin is not connected or refuses (usage limit, plan), say so with its message and go on with store listings and the designer's files.
4. **Build the board** on a page "Market scan" in the app file: one row per app with its name, platform, source link (the mobbin_url or store link), the date and its screens, placed as image fills with the Figma tools (download Mobbin's high-res image_url to the session's scratch folder first, since its links expire; never place a preview or a link). These are reference images, not art: the Images and art rules in references/identity.md don't apply to them. The board is reference only: never put these images in screens or parts. If the done check counts this page, report it as reference, not fails.
5. **Read the market.** Under the board write, in English since agents use it later (rule Why lines, reviews), each point naming the apps and screens it comes from, never impressions:
   - **Conventions to keep:** what most apps share and users likely expect (navigation, where the main action sits, the result layout, the paywall shape).
   - **What works:** one or two strengths per app worth building on.
   - **Weak spots:** what most do badly: generic tells (references/identity.md), poor contrast, clutter, too much text, ads in the way, a forgettable signature moment.
   - **Shared look:** the palette, type and art most of them use. This becomes the Avoided line (references/identity.md, "Obvious first, then away from it").
   - **Opportunity:** two or three lines: build on X, improve Y, stand apart from Z.
6. **Gate 3a.** Show the board and the reading. The designer confirms or corrects it (adds or drops apps, disagrees with a point). No directions are drafted before this OK.

### 3b. Directions

7. **Draft the directions.** Two or three, each with a name from its mood ("Night ink", not "Option A"), one line on why it fits the brief, and one line "Builds on / Improves" naming the scan findings it answers. Each one has: a typeface pairing (references/identity.md, "Choosing typefaces"), a palette (references/color.md, "Suggesting a palette"), shape language and depth method, illustration style with a draft art style prompt block, background motif, icon set and signature moment. Keep the conventions from step 5 unless the brief says otherwise; differ in the look. Take patterns from the market, never one app's look, art, mascot or whole layout. Directions differ on at least two of: typeface class (serif, sans, rounded, mono, display), palette temperature and lightness, shape language, art medium. Three hue swaps of one layout are one direction. What the brand fixes stays the same in every direction; the directions differ on two of the axes left (or on all that are left, if fewer). If the brief asks for a safe look, one direction may stay close to the category: say so in its why line.
8. **One tile per direction**, side by side on page Design, each a frame named "Style tile · <direction>", with the Avoided line once above all tiles. Every tile draws the same two sample screens, so only the style differs: a moment screen (the signature moment or onboarding) and a functional screen (header, list, primary button, a badge, an error field), with realistic content (references/identity.md, "Real content"). Beside them: the name, the why and "Builds on / Improves" lines, a type specimen (display, title, body and caption, with one line in each language of the brief), the ramps, both sample screens again in Dark (every app has Light and Dark from day 0), and the signature elements. A contrast table goes under each tile (references/color.md, step 4). Tile values are raw seeds on the tile only: no App Color or Typography values, text styles or rules yet. If the done check counts them, report them as style tile seeds, not fails, and never bind or restyle the tiles to clear the count. Art: at most one image per tile, on its moment screen, made with that direction's draft prompt block and labeled "Draft art" (references/identity.md, Images and art); the functional screen uses the Illustration text box if it needs art.
9. **Check before showing.** For each tile: cover the app name, and if it could be any app it is not done; set it next to its closest app from the scan, and if the two could be mistaken for each other it is not done; count the generic tells (references/identity.md): at most two, each chosen on purpose; no contrast fail unless flagged; the type specimen shows every language of the brief with no missing glyph, fallback font or clipped diacritic. Across the first tiles: the directions differ on two axes (step 7). A mix tile (step 10) skips that one. Fix what fails, or name what is left when you show them.
10. **Gate 3b: pick, mix or redirect.** Show the tiles and ask the designer to pick one, mix (for example one direction's palette with another's type), or redirect. A mix is redrawn as one new tile and checked again (step 9) before it is approved, since parts that work apart can clash. If a second round still misses, ask which mood word, reference, scan finding or brand fact is wrong instead of drafting more directions.
11. **Write it.** After the OK, through the Approval loop: the style rules (2.1, 2.2, 2.4) and the art rule, each with its Why (naming the scan finding it answers where there is one) and with the font's source and license; the approved art style prompt block; then the color rule and the values. A wrap app writes the App Color and Typography values and text styles now (references/color.md, step 5, which also runs the done check and offers the color review). A fork app only records the approved values in the rules now and sets them at the start of stage 5, because its parts take a value the moment it is set and the stage 4 wireframes must stay plain. Remake the approved tile's draft art with the approved block; draft art never goes on an app screen. The chosen tile stays on page Design, labeled "Approved, <date>". Move the others into a section "Rejected directions" with one line each on why, so a later restyle does not offer them again. The Market scan page stays as the reference for later screens and reviews.

## Example

**Start a new app file.** Prompt: "Start a new app called X on the base."
- Check the base version and this skill's version.
- Ask the designer to duplicate the base and send the link. Then follow "Starting a fork app" in references/fork.md: what to remove, the app blocks, the stamp.
- Ask the designer for what the base can't decide: screen size, typeface, colors, and whether IAA is on. Never invent them.
- Add the app's rules page and change variable values only through the approval loop.

## Gotcha

- To add a spec block (a new BRIEF or SITEMAP page), call `whoami` first and check `specs_enabled`, create the page, switch to it, then `figma.spec.createOnCanvasAsync({ title, content })`. Give it a non-empty title: the title becomes the block name you find it by.
