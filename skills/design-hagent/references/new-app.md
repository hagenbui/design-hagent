# New app: setup and process

Part of the design-hagent skill. Read when you start a new app, set up a tier 2 file that has no rules, or work through a stage of the new app process. SKILL.md still applies.

## Starting a tier 2 file with no rules

If an app file has no page AGENT RULES (PROJECT), or that page has no RULES block, set it up before any other work. Claim the rules page first. The order is: template, then the file's own preferences on top, then the designer's OK.

1. **Template.** A new app is a duplicate of the Tier 2 Template (see Files). It already has the blocks RULES, FLOWS, MAPPING, FINDINGS, SKILL FINDINGS, CHANGELOG and UX COPY as skeletons, with the read guide table, Claims, Changed since, the mix model draft and empty Settings. Replace "App name" and set the stamp. If an older app file has no rules page, copy the block set and headings from the Tier 2 Template, never from the trial app. the trial app's rules (its typeface, colors, parts, flows, findings, Premium tone) stay in the trial app. Give each rule you take from the template the source "template, date".
2. **Read the file's preferences.** Without editing anything, scan what the designer already made: typefaces and sizes in use, fills, corner radius, spacing, repeated layers and their names, page and flow layout, and the app's language. Report counts with node links, not impressions.
3. **Tweak the template.** Write each preference as a pending line under the template rule it changes: "Pending: the file uses X (N nodes, link). Template says Y. Proposal: Z." A preference can change a template rule, never a base rule. Where the file breaks a base rule (raw values, detached parts), log it in FINDINGS instead.
4. **Approve.** Show the designer the pending list. Approved lines become rules with the source "designer, date". Rejected lines are removed.
5. **Finish.** Add the "Built on" stamp and a CHANGELOG line. Local Typography variables, text styles, the color collection and page App Components follow the approval loop as usual.

## New app process

Five stages, in this order. Each one ends with the designer's OK, and the next one does not start before it. Record each stage in the file. If a stage needs facts you don't have, ask. Never invent the PO's knowledge.

1. **Context.** Read what the designer and the PO give you (documents, links, Figma, Drive). Write the page AGENT BRIEF: goal, audience, platforms and languages, features, monetization, references, constraints, open questions. Mark every unknown "to confirm". Gate: the brief is confirmed.
2. **Sitemap.** Write the tree on the page AGENT SITEMAP: feature, then screen, then state, numbered the way FLOWS will be. Every sitemap includes a language flow unless the brief says the app is single-language: a first-run language step before onboarding, and a Language row in Settings that opens a language list. Mark it "to confirm" when the brief doesn't say. A visual tree below it or in FigJam is optional, and the outline stays the source. Gate: the sitemap is approved.
3. **Visual exploration.** Explore two or three whole style directions on page Design and let the designer pick or mix one, following "Stage 3: Visual exploration" below. Gate: one direction is approved, and only then written as rules and values.
4. **Wireframe.** Draw the sitemap screens in grayscale from base parts only, with the Illustration text box for art and Ad Slot for ads. The base is already plain, so it is the wireframe kit. Then write the parts needed list in MAPPING: base part used, missing (a FINDINGS T item), or custom (wrap, fork, local). Gate: the parts list is approved.
5. **Build.** Start with the template's wrap set (rename App to the app name; it follows the App Color and Typography values from stage 3, and each wrap is checked the first time a screen uses it), then base instances, then other custom parts per the mix model (wrap first), then polish: done check, reapply scan, states, copy, art, both screen sizes. Gate: each screen and each custom part.

Do not draw screens for stage 4 or 5 before stage 3 is approved. The Tier 2 Template already has the BRIEF and SITEMAP pages, so stages 1 and 2 start by filling them.

## Stage 3: Visual exploration

A direction is a whole look, not a palette: a typeface pairing, a palette, shape language and depth method, an art medium and the rest of the signature kit (references/identity.md), chosen to fit together. The designer compares two or three directions side by side, picks or mixes one, and only that one becomes rules.

1. **Inputs.** From the BRIEF take the audience, platforms, languages, three concrete mood words, one domain object, a dark appearance or not, and any brand material (logo, color, typeface). Ask for what is missing (references/identity.md, "The signature kit"). Never invent a brand color, logo or typeface. When a screen library connector such as Mobbin is available, look at five to eight apps in the same category and note what they share. Never copy one.
2. **Avoided.** Write in one line the direction any generator or the category would pick (references/identity.md, "Obvious first, then away from it"). It goes once above all tiles.
3. **Draft the directions.** Two or three, each with a name from its mood ("Night ink", not "Option A") and one line on why it fits the brief. Each one has: a typeface pairing (references/identity.md, "Choosing typefaces"), a palette (references/color.md, "Suggesting a palette"), shape language and depth method, illustration style with a draft art style prompt block, background motif, icon set and signature moment. Directions differ on at least two of: typeface class (serif, sans, rounded, mono, display), palette temperature and lightness, shape language, art medium. Three hue swaps of one layout are one direction. What the brand fixes stays the same in every direction; the directions differ on two of the axes left (or on all that are left, if fewer). If the brief asks for a safe look, one direction may stay close to the category: say so in its why line.
4. **One tile per direction**, side by side on page Design, each a frame named "Style tile · <direction>". Every tile draws the same two sample screens, so only the style differs: a moment screen (the signature moment or onboarding) and a functional screen (header, list, primary button, a badge, an error field), with realistic content (references/identity.md, "Real content"). Beside them: the name and why line, a type specimen (display, title, body and caption, with one line in each language of the brief), the ramps, the dark version if the app has one, and the signature elements. A contrast table goes under each tile (references/color.md, step 4). Tile values are raw seeds on the tile only: no App Color or Typography values, text styles or rules yet. If the done check counts them, report them as style tile seeds, not fails, and never bind or restyle the tiles to clear the count. Art: at most one image per tile, on its moment screen, made with that direction's draft prompt block and labeled "Draft art" (SKILL.md, Images and art); the functional screen uses the Illustration text box if it needs art.
5. **Check before showing.** For each tile: cover the app name, and if it could be any app it is not done; count the generic tells (references/identity.md): at most two, each chosen on purpose; no contrast fail unless flagged; the type specimen shows every language of the brief with no missing glyph, fallback font or clipped diacritic. Across the first tiles: the directions differ on two axes (step 3). A mix tile (step 6) skips this one. Fix what fails, or name what is left when you show them.
6. **Pick, mix or redirect.** Show the tiles and ask the designer to pick one, mix (for example one direction's palette with another's type), or redirect. A mix is redrawn as one new tile and checked again (step 5) before it is approved, since parts that work apart can clash. If a second round still misses, ask which mood word, reference or brand fact is wrong instead of drafting more directions.
7. **Write it.** After the OK, through the Approval loop: the style rules (2.1, 2.2, 2.4) and the art rule, each with its Why and with the font's source and license; the approved art style prompt block; then the App Color and Typography values and text styles, and the color rule (references/color.md, step 5, which also runs the done check and offers the color review). Remake the approved tile's draft art with the approved block; draft art never goes on an app screen. The chosen tile stays on page Design, labeled "Approved, <date>". Move the others into a section "Rejected directions" with one line each on why, so a later restyle does not offer them again.

## Example

**Start a new app file.** Prompt: "Start a new app called X on the base."
- Read the base RULES and check the base version and this skill's version.
- Ask the designer to duplicate the Tier 2 Template and send the link. Then follow "Starting a tier 2 file with no rules": template, scan the file, pending lines, designer's OK, stamp.
- Ask the designer for what the base can't decide: screen size, typeface, colors, and whether IAA is on. Never invent them.
- Add the app's rules page, local Typography, text styles and color collection only through the approval loop.

## Gotcha

- To add a spec block (a new BRIEF or SITEMAP page), call `whoami` first and check `specs_enabled`, create the page, switch to it, then `figma.spec.createOnCanvasAsync({ title, content })`. Give it a non-empty title: the title becomes the block name you find it by.
