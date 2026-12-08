// Component page builder (rules/parts.md, "Component pages"). Send as one use_figma call with PAGES set.
// Claim first (SKILL.md, Working alongside other sessions), and rehearse on a copy of the file when the page is new to you.
// For each page it builds one frame "Doc / <page>": per public part a block "Part / <name>" with Head, Component (the
// part itself, moved in, never edited), Usage (from the part description), Related parts (links), Rules (links to the
// rule files of this skill) and Changelog (base only), then Private parts and Examples. A second run rebuilds the frame.
// It throws, and Figma keeps nothing, if any part differs after the move (layer count, variant names and sizes).
// RULES below is the rule index: number -> [title, file, heading anchor]. Update it when a rule is added or renumbered.
const PAGES = ['SET_ME'];   // exact page names, a few per call (a big page such as Button counts for three)
const SHOTS = PAGES.slice(0, 3);
const URL = 'https://github.com/hagenbui/design-hagent/blob/main/skills/design-hagent/';
const RULES = {"2.1":["","rules/layout.md","21"],"2.2":["","rules/layout.md","22"],"2.3":["","rules/layout.md","23"],"4.1":["Text gaps","rules/layout.md","41-text-gaps"],"4.2":["","rules/layout.md","42"],"4.3":["","rules/layout.md","43"],"4.4":["","rules/layout.md","44"],"4.5":["","rules/layout.md","45"],"4.6":["Layout ladder","rules/layout.md","46-layout-ladder"],"4.7":["No extra levels","rules/layout.md","47-no-extra-levels"],"4.8":["Full-bleed","rules/layout.md","48-full-bleed"],"4.9":["No cropping","rules/layout.md","49-no-cropping"],"4.10":["Section breaks","rules/layout.md","410-section-breaks"],"4.11":["Text alignment","rules/layout.md","411-text-alignment"],"4.12":["Modal layout","rules/layout.md","412-modal-layout"],"4.13":["Grids","rules/layout.md","413-grids"],"6.9":["One part per job","rules/parts.md","69-one-part-per-job"],"6.10":["Tap target","rules/parts.md","610-tap-target"],"6.2":["Button padding","rules/parts.md","62-button-padding"],"6.3":["List item","rules/parts.md","63-list-item"],"6.8":["Input","rules/parts.md","68-input"],"6.19":["Button fill and shadow","rules/parts.md","619-button-fill-and-shadow"],"6.20":["Edge light","rules/parts.md","620-edge-light"],"6.21":["Style switches","rules/parts.md","621-style-switches"],"6.22":["No typed separators","rules/parts.md","622-no-typed-separators"],"8.1":["Private part names","rules/parts.md","81"],"8.2":["Property names","rules/parts.md","82"],"8.3":["Component names","rules/parts.md","83"],"3.1":["Onboarding page","rules/patterns.md","31-onboarding-page"],"6.1":["Modal alignment","rules/patterns.md","61-modal-alignment"],"6.4":["Modal surfaces","rules/patterns.md","64-modal-surfaces"],"6.5":["Empty state","rules/patterns.md","65-empty-state"],"6.6":["Ad slots","rules/patterns.md","66-ad-slots"],"6.7":["Modal media","rules/patterns.md","67-modal-media"],"7.1":["Type source","rules/type.md","71-type-source"],"7.2":["","rules/type.md","72"],"7.3":["","rules/type.md","73"],"7.4":["","rules/type.md","74"],"7.5":["","rules/type.md","75"],"7.6":["","rules/type.md","76"],"7.7":["Text color roles","rules/type.md","77-text-color-roles"],"7.8":["Only styles that exist","rules/type.md","78"],"7.9":["Type roles","rules/type.md","79-type-roles"],"7.10":["Pair by role","rules/type.md","710-pair-by-role"],"7.11":["Pairing table","rules/type.md","711-pairing-table"],"7.12":["No exceptions to role sizes","rules/type.md","712"],"7.13":["Show, don't tell (text level)","rules/type.md","713-show-dont-tell-text-level"],"6.18":["Permission ask","references/app-flows.md","permissions-android-and-ios"]};
const W = 1216;
figma.skipInvisibleInstanceChildren = false;
const vars = await figma.variables.getLocalVariablesAsync(); const V = n => { const v = vars.find(x => x.name === n); if (!v) throw new Error('no var ' + n); return v; };
const styles = await figma.getLocalTextStylesAsync(); const S = n => { const s = styles.find(x => x.name.endsWith('/' + n)); if (!s) throw new Error('no style ' + n); return s; };
for (const n of ['title-lg-semibold', 'title-md-semibold', 'text-lg-regular', 'label-lg-semibold', 'label-md-semibold', 'label-sm-medium', 'text-sm-regular', 'mono-sm-medium']) await figma.loadFontAsync(S(n).fontName);
const brandFg = vars.find(v => /^Foreground\/Brand\/fg-brand(-primary)?$/.test(v.name)); const LINK = brandFg ? brandFg.name : 'Foreground/Neutral/fg-primary';
const FG = 'Foreground/Neutral/fg-primary', FG2 = 'Foreground/Neutral/fg-secondary', FG3 = 'Foreground/Neutral/fg-tertiary';
const fill = (n, name) => { const v = V(name); const c = v.resolveForConsumer(n).value; n.fills = [figma.variables.setBoundVariableForPaint({ type: 'SOLID', color: { r: c.r, g: c.g, b: c.b }, opacity: c.a === undefined ? 1 : c.a }, 'color', v)]; };
const pad = (n, name) => { for (const k of ['paddingLeft', 'paddingRight', 'paddingTop', 'paddingBottom']) n.setBoundVariable(k, V(name)); };
const frame = (parent, name, dir, gap, padding, bg) => { const f = figma.createFrame(); f.name = name; parent.appendChild(f); f.layoutMode = dir; f.primaryAxisSizingMode = 'AUTO'; f.counterAxisSizingMode = 'AUTO'; f.fills = []; f.clipsContent = false; if (gap) f.setBoundVariable('itemSpacing', V(gap)); if (padding) pad(f, padding); if (bg) fill(f, bg); return f; };
const fixedW = f => { f.layoutSizingHorizontal = 'FIXED'; f.resize(W, f.height); return f; };
const text = async (parent, chars, style, color, fillW) => { const t = figma.createText(); parent.appendChild(t); await t.setTextStyleIdAsync(S(style).id); t.characters = chars; t.name = chars.slice(0, 40); fill(t, color); if (fillW) t.layoutSizingHorizontal = 'FILL'; return t; };
let underline = null;
const link = async (t, hl) => { t.setRangeHyperlink(0, t.characters.length, hl); if (underline === false) return; const sid = t.textStyleId; try { t.textDecoration = 'UNDERLINE'; } catch (e) { underline = false; } if (t.textStyleId !== sid) { underline = false; await t.setTextStyleIdAsync(sid); } else if (underline === null) underline = true; };
const panel = (parent, name, wrap) => { const p = frame(parent, name, 'HORIZONTAL', 'Spacing/space-xl', 'Spacing/space-xl', 'Background/Neutral/bg-secondary'); for (const k of ['topLeftRadius', 'topRightRadius', 'bottomLeftRadius', 'bottomRightRadius']) p.setBoundVariable(k, V('Radius/Component/radius-surface')); if (wrap) { fixedW(p); p.layoutWrap = 'WRAP'; p.setBoundVariable('counterAxisSpacing', V('Spacing/space-xl')); } return p; };
const isRoot = n => n.type === 'COMPONENT_SET' || (n.type === 'COMPONENT' && n.parent.type !== 'COMPONENT_SET');
const sig = r => ('findAll' in r ? r.findAll().length : 0) + '|' + (r.type === 'COMPONENT_SET' ? r.children.map(c => c.name + ':' + Math.round(c.width) + 'x' + Math.round(c.height)).join(',') : Math.round(r.width) + 'x' + Math.round(r.height));
const esc = s => s.replace(/[.*+?^${}()|[\]\\\/]/g, '\\$&');
const parts = {}; const localIds = new Set();
for (const p of figma.root.children) { if (!/^(↳|✦)/.test(p.name) || /template/i.test(p.name)) continue; await p.loadAsync(); for (const r of p.findAll(isRoot)) { localIds.add(r.id); if (/^[A-Z]/.test(r.name)) parts[r.name] = r.id; } }
const names = Object.keys(parts).sort((a, b) => b.length - a.length);
const nameRe = n => new RegExp('(^|[^A-Za-z/])' + esc(n) + '(?![A-Za-z/])');
const mentions = str => { let m = str; const found = []; for (const n of names) { if (nameRe(n).test(m)) { found.push(n); m = m.split(n).join(' '.repeat(n.length)); } } return found; };
const cp = figma.root.children.find(p => p.name === 'AGENT PROGRESS'); if (cp) await cp.loadAsync(); const cl = cp && cp.findOne(n => n.type === 'SPEC_BLOCK' && n.name === 'CHANGELOG');   // base only; a file without it gets no Changelog rows
let logText = '', off = 0, more = !!cl, g = 0; while (more && g++ < 40) { const r = await figma.spec.getContent({ specNodeId: cl.id, offset: off, maxLines: 500 }); logText += r.markdown + '\n'; off += r.linesReturned; more = r.hasMore && r.linesReturned > 0; }
const logLines = logText.split('\n').filter(l => /^- 20\d\d-\d\d-\d\d/.test(l)).map(l => ({ date: l.slice(2, 12), text: l.slice(12).replace(/^\s*\(v[^)]*\)\s*/, '').replace(/\\([_*\[\]<])/g, '$1').trim(), who: mentions(l) }));
const badge = await figma.getNodeByIdAsync(parts['Badge']); const bvar = badge.children.find(c => /Type=Badge/.test(c.name) && /Icon=Off/.test(c.name) && /Delete=Off/.test(c.name) && /Selected=Off/.test(c.name) && /Size=sm/.test(c.name)); const bkey = Object.keys(badge.componentPropertyDefinitions).find(k => k.startsWith('Label#'));
const report = []; const docs = {};
for (const pn of PAGES) {
  const page = figma.root.children.find(p => p.name === pn); if (!page) throw new Error('no page ' + pn);
  await page.loadAsync(); await figma.setCurrentPageAsync(page);
  const top = n => { let x = n; while (x.parent.type !== 'PAGE') x = x.parent; return x; };
  const isNewDoc = f => f.type === 'FRAME' && f.name.startsWith('Doc / ');
  const isKit = f => f.type === 'FRAME' && f.children[0] && f.children[0].name === 'Sheet description';
  const isOldDoc = f => isNewDoc(f) || isKit(f);
  const kids = [...page.children]; const ox = Math.min(...kids.map(k => k.x)), oy = Math.min(...kids.map(k => k.y));
  const all = page.findAll(isRoot); const movable = all.filter(r => r.parent.type === 'PAGE' || isOldDoc(top(r))); const skipped = all.filter(r => !movable.includes(r)).map(r => r.name);
  if (!movable.length) { report.push({ page: pn, skipped: 'no parts' }); continue; }
  movable.sort((a, b) => (a.absoluteTransform[1][2] - b.absoluteTransform[1][2]) || (a.absoluteTransform[0][2] - b.absoluteTransform[0][2]));
  const before = Object.fromEntries(movable.map(r => [r.id, sig(r)]));
  const pub = movable.filter(r => !r.name.startsWith('_')), priv = movable.filter(r => r.name.startsWith('_'));
  const examples = kids.filter(k => (k.type === 'FRAME' || k.type === 'INSTANCE' || k.type === 'GROUP') && !isOldDoc(k));
  const oldDocs = kids.filter(isOldDoc);
  for (const d of oldDocs.filter(isNewDoc)) { const ep = d.findOne(n => n.name === 'Examples panel'); if (ep) examples.push(...ep.children); }
  const chrome = c => c.name === 'Name' || c.name === 'Badge/Separator';
  for (const f of oldDocs.filter(isKit)) {
    const within = (n, pred) => { let x = n.parent; while (x && x !== f) { if (pred(x)) return true; x = x.parent; } return false; };
    for (const n of f.findAll(n => n.type === 'INSTANCE' && !chrome(n) && !within(n, x => x.name === 'Sheet description' || isRoot(x) || x.type === 'INSTANCE'))) {
      const mc = await n.getMainComponentAsync(); if (!mc || mc.remote) continue; const owner = mc.parent && mc.parent.type === 'COMPONENT_SET' ? mc.parent : mc; if (!localIds.has(owner.id)) continue;
      let x = n; while (x.parent !== f && !x.parent.children.some(chrome) && !x.parent.children.some(c => c !== x && (isRoot(c) || ('findOne' in c && c.findOne(isRoot))))) x = x.parent;
      if (!examples.includes(x) && !examples.some(e => 'findOne' in e && e.findOne(k => k === x))) examples.push(x);
    }
  }
  const clean = page.name.replace(/^[^A-Za-z]+/, '').trim();
  const doc = figma.createFrame(); doc.name = 'Doc / ' + clean; page.appendChild(doc); doc.x = ox; doc.y = oy; doc.layoutMode = 'VERTICAL'; doc.primaryAxisSizingMode = 'AUTO'; doc.counterAxisSizingMode = 'AUTO'; doc.minWidth = 1280; doc.clipsContent = false; doc.setBoundVariable('itemSpacing', V('Spacing/space-2xl')); pad(doc, 'Spacing/space-2xl'); fill(doc, 'Background/Neutral/bg-primary');
  const multi = pub.length > 1; const noDesc = [];
  if (multi) { const h = fixedW(frame(doc, 'Page head', 'VERTICAL', 'Spacing/Layout/text-gap-loose')); await text(h, clean, 'title-lg-semibold', FG, true); await text(h, pub.length + ' parts on this page: ' + pub.map(r => r.name).join(', ') + '.', 'text-lg-regular', FG2, true); }
  const label = async (parent, s) => await text(parent, s, 'label-lg-semibold', FG);
  for (const r of pub) {
    const D = {}; for (const line of (r.description || '').split('\n')) { const m = line.match(/^([A-Z][A-Za-z ]{2,24}): (.*)$/); if (m && !(m[1] in D)) D[m[1]] = m[2]; }
    const blk = frame(doc, 'Part / ' + r.name, 'VERTICAL', 'Spacing/space-xl');
    const head = fixedW(frame(blk, 'Head', 'VERTICAL', 'Spacing/Layout/text-gap-loose'));
    await text(head, r.name, multi ? 'title-md-semibold' : 'title-lg-semibold', FG, true);
    if (D['Use for']) { let j = D['Use for'].split(/\. (?=[A-Z])/)[0].trim(); j = j[0].toUpperCase() + j.slice(1); if (!/[.!?]$/.test(j)) j += '.'; await text(head, j, 'text-lg-regular', FG2, true); }
    const meta = frame(head, 'Meta', 'HORIZONTAL', 'Spacing/Layout/inline-gap'); const rev = (r.description || '').match(/Reviewed (20\d\d-\d\d-\d\d)/);
    for (const l of ['Public part', r.type === 'COMPONENT_SET' ? r.children.length + ' variants' : '1 component', rev ? 'Reviewed ' + rev[1] : null].filter(Boolean)) { const b = bvar.createInstance(); meta.appendChild(b); b.setProperties({ [bkey]: l }); }
    const comp = frame(blk, 'Component', 'VERTICAL', 'Spacing/Layout/group-gap'); await label(comp, 'Component'); panel(comp, 'Component panel').appendChild(r);
    const use = fixedW(frame(blk, 'Usage', 'VERTICAL', 'Spacing/Layout/group-gap')); await label(use, 'Usage');
    if (!D['Use for']) { noDesc.push(r.name); await text(use, 'No description in the standard form yet (Use for, Do not use for, Pairs with, Properties, States).', 'text-sm-regular', FG3, true); }
    else for (const group of [['Use for', 'Do not use for', 'Pairs with'], ['Properties', 'States', 'Invalid combinations'], ['Motion', 'App rule']]) { const have = group.filter(k => D[k]); if (!have.length) continue; const row = frame(use, group[0] + ' row', 'HORIZONTAL', 'Spacing/space-xl'); row.layoutSizingHorizontal = 'FILL'; for (const k of group) { const col = frame(row, k, 'VERTICAL', 'Spacing/Layout/text-gap'); col.layoutSizingHorizontal = 'FILL'; if (D[k]) { await text(col, k, 'label-md-semibold', FG, true); await text(col, D[k], 'text-sm-regular', FG2, true); } } }
    const rel = mentions(r.description || '').filter(n => n !== r.name);
    if (rel.length) { const s = fixedW(frame(blk, 'Related parts', 'VERTICAL', 'Spacing/Layout/group-gap')); await label(s, 'Related parts'); const row = frame(s, 'Links', 'HORIZONTAL', 'Spacing/space-md'); row.layoutSizingHorizontal = 'FILL'; row.layoutWrap = 'WRAP'; row.setBoundVariable('counterAxisSpacing', V('Spacing/space-xsm')); for (const n of rel.sort()) { const t = await text(row, n, 'label-md-semibold', LINK); await link(t, { type: 'NODE', value: parts[n] }); } }
    const ids = [...new Set(((r.description || '').replace(/^App rule: .*$/m, '').match(/\b\d{1,2}\.\d{1,2}\b/g) || []).filter(i => RULES[i]))].sort((a, b) => a.split('.')[0] - b.split('.')[0] || a.split('.')[1] - b.split('.')[1]);
    if (ids.length) { const s = fixedW(frame(blk, 'Rules', 'VERTICAL', 'Spacing/Layout/stack-gap')); await label(s, 'Rules'); for (const i of ids) { const [title, file, anchor] = RULES[i]; const row = frame(s, 'Rule ' + i, 'HORIZONTAL', 'Spacing/space-md'); row.layoutSizingHorizontal = 'FILL'; const a = await text(row, i, 'mono-sm-medium', FG); a.textAutoResize = 'HEIGHT'; a.resize(48, a.height); const str = title ? title + ' (' + file + ')' : 'Rule ' + i + ' (' + file + ')'; const t = await text(row, str, 'text-sm-regular', LINK); await link(t, { type: 'URL', value: URL + file + (anchor ? '#' + anchor : '') }); } }
    const log = logLines.filter(l => l.who.includes(r.name)).slice(0, 3);
    if (log.length) { const s = fixedW(frame(blk, 'Changelog', 'VERTICAL', 'Spacing/Layout/stack-gap')); await label(s, 'Changelog'); for (const l of log) { const row = frame(s, l.date, 'HORIZONTAL', 'Spacing/space-md'); row.layoutSizingHorizontal = 'FILL'; const a = await text(row, l.date, 'mono-sm-medium', FG); a.textAutoResize = 'HEIGHT'; a.resize(96, a.height); const bits = l.text.split(/(?<=[.;:]) /); const at = bits.findIndex(b => nameRe(r.name).test(b)); let tx = at > 0 ? bits.slice(at).join(' ') : l.text; tx = tx[0].toUpperCase() + tx.slice(1); if (tx.length > 220) tx = tx.slice(0, tx.lastIndexOf(' ', 220)) + ' …'; await text(row, tx, 'text-sm-regular', FG2, true); } }
  }
  if (priv.length) { const s = frame(doc, 'Private parts', 'VERTICAL', 'Spacing/Layout/group-gap'); await label(s, 'Private parts (used inside the parts above, never placed on a screen)'); const p = panel(s, 'Private panel', true); for (const r of priv) { const col = frame(p, r.name, 'VERTICAL', 'Spacing/Layout/stack-gap'); col.appendChild(r); await text(col, r.name, 'label-sm-medium', FG2); } }
  if (examples.length) { const s = frame(doc, 'Examples', 'VERTICAL', 'Spacing/Layout/group-gap'); await label(s, 'Examples'); const p = panel(s, 'Examples panel'); for (const e of examples) p.appendChild(e); }
  for (const f of oldDocs) { if (f.findOne(isRoot)) throw new Error(page.name + ': old frame still holds a part: ' + f.name); f.remove(); }
  const changed = movable.filter(r => sig(r) !== before[r.id]).map(r => r.name); if (changed.length) throw new Error(page.name + ': parts differ after the move: ' + changed.join(', '));
  docs[pn] = doc;
  report.push({ page: page.name, doc: doc.id, size: Math.round(doc.width) + 'x' + Math.round(doc.height), public: pub.map(r => r.name), private: priv.length, examples: examples.map(e => e.name), removedOld: oldDocs.length, leftInPlace: skipped, noDesc, top: page.children.length });
}
for (const pn of SHOTS) if (docs[pn]) await docs[pn].screenshot({ maxWidth: 640, maxHeight: 1000 }).catch(() => null);
return { underline, report };
