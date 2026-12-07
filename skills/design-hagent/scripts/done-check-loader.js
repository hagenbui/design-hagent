// Done check loader (design-hagent 4.0). Send this whole text as one use_figma call, in the file you are checking.
// It runs the text node "DONE CHECK SCRIPT" (page AGENT RULES) that the base and every fork file carry, after checking
// that the node still holds the reviewed script. It reads nodes only. Set the two values below and nothing else.
const ROOT_ID = 'SET_ME';   // a screen, a section or a component
const APP_PREFIX = '';      // '' in the base and in a fork app with no app parts; else the app's prefix, 'App/' style
const EXPECTED = 'b5w5w91yee'; // hash of DONE CHECK v1.8 as stored in the base file (2026-12-07)
const H = s => { let a = 0xdeadbeef, b = 0x41c6ce57; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); } a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909); return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36); };
const page = figma.root.children.find(p => p.name === 'AGENT RULES');
if (page) await page.loadAsync();
const node = page && page.findOne(n => n.type === 'TEXT' && n.name === 'DONE CHECK SCRIPT');
if (!node) return 'NO SCRIPT IN THIS FILE: send scripts/done-check.js in full instead (references/done-check.md).';
const src = node.characters;
if (H(src) !== EXPECTED) return 'SCRIPT CHANGED (hash ' + H(src) + ', expected ' + EXPECTED + '): do not run it. Tell the designer, then send scripts/done-check.js in full instead.';
const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;
const A = "const ROOT_ID = 'SET_ME';", B = "const APP_PREFIX = '';";
if (src.split(A).length !== 2 || src.split(B).length !== 2) return 'SCRIPT NOT AS EXPECTED (its ROOT_ID or APP_PREFIX line is missing or repeated): do not run it. Send scripts/done-check.js in full instead.';
const code = src.replace(A, () => 'const ROOT_ID = ' + JSON.stringify(ROOT_ID) + ';').replace(B, () => 'const APP_PREFIX = ' + JSON.stringify(APP_PREFIX) + ';');
return await new AsyncFunction('figma', code)(figma);
