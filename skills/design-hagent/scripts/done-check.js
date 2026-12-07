// DONE CHECK v1.8 (Design System Base, 2026-12-07: check 12 style switches, rule 6.21; v1.7 2026-12-05: check 6 crop includes drop shadow reach, so a clipped shadow counts; v1.6 2026-11-28: check 11 one part per job, rule 6.9; v1.5 2026-11-24: check 10 added after an app finding SF-4; v1.4 checks 8 and 9 after an app finding SF-1; v1.3 2026-11-14, widths 375/360, absolute children skipped in shell order (rule 3.1); v1.1 2026-11-07: skips component set frames, check 3 only outside app parts). Read only: it changes nothing.
// Checks: 1 raw values (spacing, radius, color, stroke) | 2 text without a local style | 3 base part placed directly on an app screen | 4 lookalike frames, generic names, broken instances | 5 screen shell order | 6 width 375/360, cropped content | 8 base part with base colors inside an app part (app files) | 9 button fill same as the screen background | 10 app part with a layer wider than itself (a wrap that does not stretch). | 11 one job done by two or more app parts (rule 6.9). | 12 a layer set to another Edge or Shadow mode than its root, and the modes the root resolves to (rule 6.21). Check 7 (override reasons) and screenshots are manual.
// Use: paste into use_figma, set ROOT_ID (a screen or component) and APP_PREFIX ('' in the base file, e.g. 'App/' in an app file).
const ROOT_ID = 'SET_ME';
const APP_PREFIX = '';
const EXEMPT = /^(Status Bar|Nav Bar|Home Indicator|_?Device)/i;
const GENERIC = /^(Frame|Group|Vector|Rectangle|Ellipse|Line)( \d+)?$/;
const LOOKALIKE = /^(Button|Card|List Item|Header|Badge|Dialog|Bottom Sheet|Input|InputField|Switch|Tab)$/i;
const root = await figma.getNodeByIdAsync(ROOT_ID);
if (!root) return 'ROOT_ID not found';
const flags = {}; const add = (k, n, extra) => { (flags[k] = flags[k] || []).push(n.id + ' ' + n.name + (extra ? ' (' + extra + ')' : '')); };
const bv = n => n.boundVariables || {};
const KEEPS_BASE = /^(Switch|Radio Button|Check Box|Status Bar|Nav Bar|icon|Lucide|Icon\/)/; // T2: these keep base colors on purpose
const rootFillVar = (Array.isArray(root.fills) && root.fills[0] && root.fills[0].boundVariables && root.fills[0].boundVariables.color) ? root.fills[0].boundVariables.color.id : null;
async function walk(n, insideInstance, inComp, insideApp) {
  inComp = inComp || n.type === 'COMPONENT' || n.type === 'COMPONENT_SET';
  if (n.visible === false) return;
  const isInst = n.type === 'INSTANCE';
  if (isInst && EXEMPT.test(n.name)) return; // system parts (Status Bar, Nav Bar) are exempt
  if (isInst) {
    const mc = await n.getMainComponentAsync();
    const name = mc ? (mc.parent && mc.parent.type === 'COMPONENT_SET' ? mc.parent.name : mc.name) : '?';
    if (!insideInstance && !inComp && APP_PREFIX && mc && mc.remote && !name.startsWith(APP_PREFIX) && !EXEMPT.test(name)) add('3 base part placed directly on app screen', n, name);
    if (!mc) add('4 instance without main component', n);
    if (mc && APP_PREFIX && name.startsWith(APP_PREFIX)) insideApp = true;
    if (mc && APP_PREFIX && insideApp && mc.remote && !KEEPS_BASE.test(name) && n.name !== 'Base (styling only)') {
      for (const f of (Array.isArray(n.fills) ? n.fills : [])) { const b = f.boundVariables && f.boundVariables.color; if (b) { const v = await figma.variables.getVariableByIdAsync(b.id); if (v && v.remote) { add('8 base part with base colors inside an app part', n, name + ' fill ' + v.name); break; } } }
    }
    if (mc && APP_PREFIX && name.startsWith(APP_PREFIX) && 'children' in n && n.children.some(c => c.visible !== false && c.width > n.width + 0.5)) add('10 app part with a layer wider than itself', n, name + ' ' + Math.round(n.width));
    if (mc && rootFillVar && /Button/.test(name)) { for (const f of (Array.isArray(n.fills) ? n.fills : [])) { const b = f.boundVariables && f.boundVariables.color; if (b && b.id === rootFillVar && f.visible !== false) { add('9 button fill same as screen background', n, name); break; } } }
  }
  if (!insideInstance && n.type !== 'COMPONENT_SET') {
    if ('layoutMode' in n && n.layoutMode !== 'NONE') {
      for (const k of ['paddingLeft','paddingRight','paddingTop','paddingBottom','itemSpacing','counterAxisSpacing']) {
        if (n[k] && n[k] !== 0 && !bv(n)[k] && !(k === 'itemSpacing' && n.primaryAxisAlignItems === 'SPACE_BETWEEN')) add('1 raw spacing', n, k + '=' + n[k]);
      }
    }
    if ('topLeftRadius' in n && n.type !== 'TEXT') {
      for (const k of ['topLeftRadius','topRightRadius','bottomLeftRadius','bottomRightRadius']) if (n[k] && !bv(n)[k]) { add('1 raw radius', n, k + '=' + n[k]); break; }
    }
    for (const prop of ['fills','strokes']) {
      const ps = n[prop];
      if (Array.isArray(ps)) ps.forEach((p, i) => { if (p.visible !== false && p.type === 'SOLID' && !(p.boundVariables && p.boundVariables.color)) add('1 raw color', n, prop + '[' + i + ']'); });
    }
    if (Array.isArray(n.strokes) && n.strokes.length && n.strokeWeight && typeof n.strokeWeight === 'number' && !bv(n).strokeWeight && !bv(n).strokeTopWeight) add('1 raw stroke weight', n, 'strokeWeight=' + n.strokeWeight);
    if (n.type === 'TEXT') {
      if (!n.textStyleId || n.textStyleId === figma.mixed) add('2 text without one local style', n);
    }
    if (n.type === 'FRAME' && LOOKALIKE.test(n.name)) add('4 lookalike frame (should be an instance)', n);
    if (GENERIC.test(n.name) && n !== root) add('4 generic layer name', n);
    if (n.type === 'FRAME' && n.clipsContent && n !== root && 'children' in n && n.absoluteBoundingBox) { const f = n.absoluteBoundingBox; const reach = c => { const r = c.absoluteBoundingBox; if (!r) return null; let x0 = r.x, y0 = r.y, x1 = r.x + r.width, y1 = r.y + r.height; for (const e of (Array.isArray(c.effects) ? c.effects : [])) if (e.visible !== false && e.type === 'DROP_SHADOW') { const g = (e.radius || 0) + (e.spread || 0); if (g <= 0 && !e.offset.x && !e.offset.y) continue; x0 = Math.min(x0, r.x + e.offset.x - g); y0 = Math.min(y0, r.y + e.offset.y - g); x1 = Math.max(x1, r.x + r.width + e.offset.x + g); y1 = Math.max(y1, r.y + r.height + e.offset.y + g); } return { x0, y0, x1, y1 }; }; const hit = n.children.find(c => { if (c.visible === false) return false; const r = reach(c); return r && (r.x0 < f.x - 0.5 || r.y0 < f.y - 0.5 || r.x1 > f.x + f.width + 0.5 || r.y1 > f.y + f.height + 0.5); }); if (hit) add('6 content cropped', n, hit.name); } // v1.7: reach includes drop shadows (offset + blur + spread); render bounds can't show this, Figma clips them at the parent
  }
  if ('children' in n) for (const c of n.children) await walk(c, insideInstance || isInst, inComp, insideApp);
}
figma.skipInvisibleInstanceChildren = false;
await walk(root, false, false, false);
// 5 screen shell order (screens only: root is a FRAME with Content child)
if (root.type === 'FRAME' && 'children' in root) {
  const names = root.children.filter(c => c.visible !== false && c.layoutPositioning !== 'ABSOLUTE').map(c => c.name);
  const order = ['Status Bar', 'Header', 'Content', 'Bottom bar', 'Nav'];
  const idx = names.map(nm => order.findIndex(o => nm.toLowerCase().includes(o.toLowerCase()))).filter(i => i >= 0);
  if (names.some(nm => /content/i.test(nm))) { for (let i = 1; i < idx.length; i++) if (idx[i] < idx[i-1]) { (flags['5 shell order'] = flags['5 shell order'] || []).push(names.join(' > ')); break; } }
  if (![375, 360].includes(Math.round(root.width))) (flags['6 width not 375 or 360'] = []).push(String(root.width));
}
// 11 one part per job (app files, rule 6.9): a job done by two or more app parts. Job comes from "Wraps: base X" or "Fork of: base X" in the description, else from the name. Parts inside base parts are skipped.
if (APP_PREFIX) {
  const FALLBACK = [['List Item',/list ?item|list ?row|settings? ?(row|item)|menu ?item/i],['List Card',/list ?card|list ?group/i],['Header',/header|toolbar|top ?bar/i],['InputField',/input ?field|text ?field|search ?field/i],['Bottom Navigation',/bottom ?nav|tab ?bar/i],['Dialog',/dialog/i],['Bottom Sheet',/bottom ?sheet/i],['Empty State',/empty ?state/i]];
  const owner = mc => mc.parent && mc.parent.type === 'COMPONENT_SET' ? mc.parent : mc;
  const jobOf = o => { const m = (o.description || '').match(/^(?:Wraps|Fork of):\s*base\s+([^.,;\n]+)/i); if (m) return m[1].trim(); if (/Icon\//.test(o.name)) return null; const f = FALLBACK.find(([k, r]) => r.test(o.name.replace(/^[A-Za-z]+\//, ''))); return f ? f[0] + ' (from name)' : null; };
  const usage = {};
  async function walk11(n, inRemote) {
    if (n.visible === false) return;
    let remote = inRemote;
    if (n.type === 'INSTANCE') { const mc = await n.getMainComponentAsync(); if (mc && mc.remote) remote = true; else if (mc && !inRemote) { const o = owner(mc); const j = jobOf(o); if (j) { const u = usage[j.replace(' (from name)', '')] = usage[j.replace(' (from name)', '')] || {}; u[o.name + ' ' + o.id] = (u[o.name + ' ' + o.id] || 0) + 1; } } }
    if ('children' in n) for (const c of n.children) await walk11(c, remote);
  }
  await walk11(root, false);
  for (const [job, m] of Object.entries(usage)) if (Object.keys(m).length > 1) (flags['11 one job, several parts'] = flags['11 one job, several parts'] || []).push(job + ': ' + Object.entries(m).map(([k, v]) => k + ' x' + v).join(' | ') + ' (keep the one MAPPING lists)');
}
// 12 style switches (rule 6.21): the Edge and Shadow modes the root resolves to, and layers inside it set to another mode.
const styleModes = {}; const styleCols = {};
for (const [cid, mid] of Object.entries(root.resolvedVariableModes || {})) { const c = await figma.variables.getVariableCollectionByIdAsync(cid); if (c && (c.name === 'Edge' || c.name === 'Shadow')) { const m = c.modes.find(x => x.modeId === mid); styleModes[c.name] = m ? m.name : mid; styleCols[cid] = mid; } }
if ('findAll' in root) for (const n of root.findAll(x => 'explicitVariableModes' in x)) for (const [cid, mid] of Object.entries(n.explicitVariableModes || {})) if (styleCols[cid] && styleCols[cid] !== mid) add('12 style switch differs from the root', n);
const summary = Object.fromEntries(Object.entries(flags).map(([k, v]) => [k, v.length]));
const detail = Object.fromEntries(Object.entries(flags).map(([k, v]) => [k, v.slice(0, 15)]));
return { root: root.name, styleModes, total: Object.values(summary).reduce((a, b) => a + b, 0), summary, detail,
  manual: ['7 every app part override has a reason in the project mapping table', 'screenshots at 375 and 360 side by side'] };
