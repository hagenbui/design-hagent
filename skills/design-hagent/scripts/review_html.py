"""Build the design review HTML from a small JSON file, so the agent never writes or reads HTML.

Usage: python3 -I review_html.py <folder>/review.json
Screenshots are PNG files at <folder>/img/<node id with : as ->.png (or the screen's "image"), or one PNG per
section ("sheets") that each screen is cropped from by its "at" position, so a review needs one screenshot call.
Writes <folder>/review-<date>.html with the images embedded, and compares it with the newest earlier
review-*.html in the same folder: each issue is New or Still open, and earlier issues on screens in
this scope that are gone are Solved. The data is embedded in the page for the next comparison.
Standard library only. Format of the JSON: references/review-report.md, "HTML report".
"""
import base64, glob, html, json, os, re, sys

SEV = ['P1', 'P2', 'P3', 'UX']
L = {
    'en': dict(title='Design review', scope='Scope', date='Date', prev='Compared with', first='First review',
               new='New', open='Still open', solved='Solved', all='All', nr='Issues on screens not in this scope (not rechecked)',
               rule='Rule', ev='Evidence', imp='Impact', fix='Fix', conf='Confidence', ux='UX suggestion',
               solved_list='Solved since the previous review', none='No issues on this screen.',
               status='Status', priority='Priority', type='Type', nc='Not checked', q='Questions',
               skip='Skip', unskip='Undo skip', skipped='Skipped', reason='Why is this not needed? (optional)', export='Export skips'),
    'vi': dict(title='Đánh giá thiết kế', scope='Phạm vi', date='Ngày', prev='So với', first='Lần đánh giá đầu',
               new='Mới', open='Còn mở', solved='Đã sửa', all='Tất cả', nr='Vấn đề trên màn hình ngoài phạm vi lần này (chưa kiểm tra lại)',
               rule='Quy tắc', ev='Bằng chứng', imp='Ảnh hưởng', fix='Cách sửa', conf='Độ tin cậy', ux='Góp ý UX',
               solved_list='Đã sửa từ lần đánh giá trước', none='Không có vấn đề trên màn hình này.',
               status='Trạng thái', priority='Mức độ', type='Loại', nc='Chưa kiểm tra được', q='Câu hỏi',
               skip='Bỏ qua', unskip='Hoàn tác', skipped='Đã bỏ qua', reason='Vì sao không cần sửa? (không bắt buộc)', export='Tải danh sách bỏ qua'),
}
CSS = """body{font:14px/1.5 system-ui,sans-serif;margin:0;background:#f6f6f4;color:#1d1d1b}
header{padding:20px 24px;background:#fff;border-bottom:1px solid #e3e3df}h1{margin:0 0 4px;font-size:20px}
.meta{color:#666}.chips{margin-top:10px;display:flex;gap:6px;flex-wrap:wrap}
.chip{border:1px solid #d6d6d0;border-radius:99px;padding:2px 10px;background:#fff;cursor:pointer}
.chip.on{background:#1d1d1b;color:#fff;border-color:#1d1d1b}.lab{color:#666;min-width:80px;align-self:center}
main{padding:16px 24px;display:grid;gap:16px}
.screen{background:#fff;border:1px solid #e3e3df;border-radius:10px;padding:16px;display:grid;grid-template-columns:minmax(200px,320px) 1fr;gap:20px}
.screen h2{grid-column:1/-1;margin:0;font-size:16px}.shot{position:relative;align-self:start}
.shot img,.crop{width:100%;display:block;border-radius:6px;border:1px solid #e3e3df;background-repeat:no-repeat}
.box{position:absolute;border:2px solid var(--c);border-radius:3px;pointer-events:none}
.dot{position:absolute;transform:translate(-50%,-50%);min-width:22px;height:22px;border-radius:11px;color:#fff;font:600 12px/22px system-ui;text-align:center;box-shadow:0 0 0 2px #fff;background:var(--c)}
.P1{--c:#d92d20}.P2{--c:#e8730c}.P3{--c:#2e6fd8}.UX{--c:#6b6b66}.solved{--c:#1a8a4a}
.dot.solved{background:#fff;color:var(--c);border:2px solid var(--c);box-shadow:none}.box.solved{border-style:dashed}
ol{margin:0;padding:0;list-style:none;display:grid;gap:10px;align-content:start}li{border-left:4px solid var(--c,#ccc);padding:4px 10px}
li.solved{color:#555}.n{font-weight:700}.tag{font-size:12px;border-radius:4px;padding:1px 6px;margin-left:6px;background:#eee}
.tag.new{background:#fde7c8}.tag.solved{background:#d6f2e1}dl{margin:4px 0 0;display:grid;grid-template-columns:auto 1fr;gap:0 8px}dt{color:#666}dd{margin:0}
.hide{display:none!important}
.screen.wide{grid-template-columns:1fr}.screen.wide .shot{max-width:1100px}.group{margin:16px 0 0;font-size:18px}li.skipped{opacity:.55}.box.skipped,.dot.skipped{opacity:.3}.skip{float:right;font-size:12px;border:1px solid #d6d6d0;border-radius:6px;background:#fff;cursor:pointer;padding:1px 8px}.why{color:#555;font-size:12px;margin-top:2px}.why:empty{display:none}.export{margin-top:8px;border:1px solid #d6d6d0;border-radius:99px;padding:2px 10px;background:#fff;cursor:pointer}.notes{background:#fff;border:1px solid #e3e3df;border-radius:10px;padding:16px}.notes h2{margin:0 0 6px;font-size:16px}.notes ul{margin:0 0 12px;padding-left:20px}.intro{grid-column:1/-1;margin:0;color:#444}
.dot,li[data-i]{cursor:pointer}.box.hl,.box.sel{border-width:3px;background:color-mix(in srgb,var(--c) 18%,transparent)}
.dot.hl,.dot.sel{transform:translate(-50%,-50%) scale(1.35);z-index:2}li.hl{background:#f3f3f0}li.sel{background:#fff4e5}"""
JS = """const F={s:'all',v:'all',t:'all'};
const same=n=>document.querySelectorAll('[data-i="'+n+'"]');
const off=e=>{const sk=e.dataset.x==='1';if(F.s==='skipped'?!sk:(F.s!=='all'&&(sk||e.dataset.s!==F.s)))return true;
return ['v','t'].some(k=>F[k]!=='all'&&e.dataset[k]!==F[k]);};
const store=()=>JSON.parse(localStorage.getItem(SK)||'{}');
function mark(li,sk){same(li.dataset.i).forEach(x=>{x.dataset.x=sk?'1':'0';x.classList.toggle('skipped',!!sk);});
li.querySelector('.skip').textContent=sk?LB.unskip:LB.skip;li.querySelector('.why').textContent=sk?(LB.skipped+(sk.reason?': '+sk.reason:'')+(sk.date?' · '+sk.date:'')):'';li._sk=sk;}
function counts(){const lis=[...document.querySelectorAll('li[data-i]')];document.querySelectorAll('.chip').forEach(c=>{const k=c.dataset.k,f=c.dataset.f,keep=F[k];F[k]=f;const n=lis.filter(l=>!off(l)).length;F[k]=keep;c.textContent=c.textContent.replace(/\\d+$/,n);});}
function apply(){document.querySelectorAll('[data-i],li[data-s]').forEach(e=>e.classList.toggle('hide',off(e)));
let head=null,shown=false;const end=()=>{if(head)head.classList.toggle('hide',!shown);};
document.querySelectorAll('main>h2.group,main>section.screen').forEach(x=>{if(x.tagName==='H2'){end();head=x;shown=false;return;}
const vis=[...x.querySelectorAll('li')].some(l=>!l.classList.contains('hide'));x.classList.toggle('hide',!vis);shown=shown||vis;});end();}
const S0=store();document.querySelectorAll('li[data-key]').forEach(li=>{const k=li.dataset.key;
if(k in S0)mark(li,S0[k]);else mark(li,li.dataset.sk?JSON.parse(li.dataset.sk):null);
li.querySelector('.skip').addEventListener('click',ev=>{ev.stopPropagation();const S=store();let v=null;
if(!li._sk){const r=prompt(LB.reason,'');if(r===null)return;v={by:'PO',reason:r,date:new Date().toISOString().slice(0,10)};}
S[k]=v;localStorage.setItem(SK,JSON.stringify(S));mark(li,v);counts();apply();});});counts();
document.querySelector('.export').onclick=()=>{const out=[...document.querySelectorAll('li[data-key]')].filter(l=>l._sk).map(l=>({key:l.dataset.key,rule:l.dataset.rule,
title:l.dataset.title,screen:l.dataset.screen,skipped:l._sk}));const a=document.createElement('a');
a.href=URL.createObjectURL(new Blob([JSON.stringify(out,null,1)],{type:'application/json'}));a.download='skipped-'+SK.split('|').pop()+'.json';a.click();};
document.querySelectorAll('.chip').forEach(c=>c.onclick=()=>{document.querySelectorAll('.chip[data-k="'+c.dataset.k+'"]').forEach(x=>x.classList.toggle('on',x===c));
F[c.dataset.k]=c.dataset.f;apply();counts();});
document.querySelectorAll('li[data-i],.dot[data-i]').forEach(e=>{const n=e.dataset.i;
e.addEventListener('mouseenter',()=>same(n).forEach(x=>x.classList.add('hl')));
e.addEventListener('mouseleave',()=>same(n).forEach(x=>x.classList.remove('hl')));
e.addEventListener('click',()=>{const on=!e.classList.contains('sel');document.querySelectorAll('.sel').forEach(x=>x.classList.remove('sel'));
same(n).forEach(x=>x.classList.toggle('sel',on));if(on){const t=e.tagName==='LI'?document.querySelector('.box[data-i="'+n+'"],.dot[data-i="'+n+'"]'):document.querySelector('li[data-i="'+n+'"]');
t&&t.scrollIntoView({block:'nearest',behavior:'smooth'});}});});"""


def key(i):
    return '%s|%s' % (i['rule'], i.get('node') or '%s@%s' % (i['screen'], i.get('box')))


def read_embedded(path):
    with open(path, encoding='utf-8') as f:
        m = re.search(r'<script type="application/json" id="review-data">(.*?)</script>', f.read(), re.S)
    return json.loads(m.group(1)) if m else None


def order(path):
    """(date, round) of a report file: review-2026-12-01.html is round 1, review-2026-12-01-2.html round 2."""
    m = re.fullmatch(r'review-(\d{4}-\d{2}-\d{2})(?:-(\d+))?\.html', os.path.basename(path))
    return (m.group(1), int(m.group(2) or 1)) if m else None


def previous(folder, out):
    older = [p for p in glob.glob(os.path.join(folder, 'review-*.html')) if order(p) and order(p) < order(out)]
    return max(older, key=order) if older else None


def check(d):
    """Stop with a clear message on input the page can't show, instead of a crash or a silent gap."""
    def num(v):
        return isinstance(v, (int, float)) and not isinstance(v, bool)
    if not re.fullmatch(r'\d{4}-\d{2}-\d{2}', str(d.get('date', ''))):
        sys.exit('date must be YYYY-MM-DD, got %r' % d.get('date'))
    ids = set()
    for s in d.get('screens', []):
        size = s.get('size')
        if not (isinstance(size, list) and len(size) == 2 and all(num(v) and v > 0 for v in size)):
            sys.exit('screen %s: size must be [width, height] in Figma units, got %r' % (s.get('id'), size))
        ids.add(s.get('id'))
        if 'sheet' in s:
            sheet = next((h for h in d.get('sheets', []) if h.get('id') == s['sheet']), None)
            hs = sheet and sheet.get('size')
            if not (isinstance(hs, list) and len(hs) == 2 and all(num(v) and v > 0 for v in hs)):
                sys.exit('screen %s: sheet %r is not in sheets or has no size' % (s.get('id'), s['sheet']))
            at = s.get('at')
            if not (isinstance(at, list) and len(at) == 2 and all(num(v) for v in at)):
                sys.exit('screen %s: at must be [x, y], its position in the sheet' % s.get('id'))
    for i in d.get('issues', []):
        if i.get('severity') not in SEV:
            sys.exit('issue %s: severity must be one of %s, got %r' % (i.get('rule'), ', '.join(SEV), i.get('severity')))
        if i.get('screen') not in ids:
            sys.exit('issue %s: screen %r is not in screens' % (i.get('rule'), i.get('screen')))
        if 'box' in i and not (isinstance(i['box'], list) and len(i['box']) == 4 and all(num(v) for v in i['box'])):
            sys.exit('issue %s: box must be [x, y, w, h], got %r' % (i.get('rule'), i['box']))


def margin(sheet):
    """Uniform margin (Figma units) the screenshot adds around the node, solved from its pixel size."""
    if not sheet.get('px'):
        return 0
    (W, H), (pw, ph) = sheet['size'], sheet['px']
    if pw == ph:
        return 0
    m = (W * ph - H * pw) / (2 * (pw - ph))
    return m if abs(m) >= 0.5 else 0


def main(argv):
    src = argv[0]
    folder = os.path.dirname(os.path.abspath(src))
    with open(src, encoding='utf-8') as f:
        d = json.load(f)
    check(d)
    t = L.get(d.get('language', 'en'), L['en'])
    rnd = int(d.get('round', 1))  # a second review the same day gets its own page and compares with the first
    out = os.path.join(folder, 'review-%s%s.html' % (d['date'], '-%d' % rnd if rnd > 1 else ''))
    screens = {s['id']: s for s in d['screens']}
    def load(rel, what):
        p = os.path.join(folder, rel)
        if not os.path.isfile(p):
            sys.exit('missing screenshot for %s: %s' % (what, p))
        with open(p, 'rb') as f:
            return 'data:image/png;base64,' + base64.b64encode(f.read()).decode()
    used = {s['sheet'] for s in d['screens'] if 'sheet' in s}
    d['_sheets'] = {h['id']: dict(h, _img=load(h.get('image') or 'img/sheet-%s.png' % h['id'], 'sheet ' + h['id']), _n=n)
                    for n, h in enumerate(d.get('sheets', [])) if h['id'] in used}
    for s in d['screens']:
        if 'sheet' not in s:
            s['_img'] = load(s.get('image') or 'img/%s.png' % s['id'].replace(':', '-'), s['id'])
    issues = sorted(d['issues'], key=lambda i: (SEV.index(i['severity']), i['screen']))
    prev_path = previous(folder, out)
    prev = read_embedded(prev_path) if prev_path else None
    if not prev:
        prev_path = None
    # earlier issues = last report's issues plus what it carried from screens it did not recheck
    prev_keys = {key(i): i for i in (prev['issues'] + prev.get('carried', []))} if prev else {}
    for n, i in enumerate(issues, 1):
        i['n'], i['status'] = n, 'open' if key(i) in prev_keys else 'new'
        before = prev_keys.get(key(i), {})
        if before.get('skipped') and not i.get('skipped'):
            i['skipped'] = before['skipped']  # a PO skip stays until someone undoes it
    cur = {key(i) for i in issues}
    gone = [i for k, i in prev_keys.items() if k not in cur]
    solved = [dict(i, status='solved') for i in gone if i['screen'] in screens]
    carried = [i for i in gone if i['screen'] not in screens]
    data = {k: d[k] for k in ('app', 'date', 'language', 'scope') if k in d}
    data.update(screens=[{k: v for k, v in s.items() if k != '_img'} for s in d['screens']], issues=issues, solved=solved,
                carried=carried, not_rechecked=len(carried), previous=os.path.basename(prev_path) if prev_path else None)
    with open(out, 'w', encoding='utf-8') as f:
        f.write(render(d, data, screens, t))
    return out


def render(d, data, screens, t):
    e = html.escape
    issues, solved = data['issues'], data['solved']
    cnt = lambda f: sum(1 for i in issues if f(i))
    live = lambda st: cnt(lambda i: i['status'] == st and not i.get('skipped'))
    chips = [('all', t['all'], len(issues) + len(solved)), ('new', t['new'], live('new')), ('open', t['open'], live('open')),
             ('solved', t['solved'], len(solved)), ('skipped', t['skipped'], cnt(lambda i: bool(i.get('skipped'))))]
    sev = ' · '.join('%s %d' % (s if s != 'UX' else t['ux'], cnt(lambda i, s=s: i.get('severity') == s)) for s in SEV)
    h = ['<!doctype html><html lang="%s"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
         '<title>%s · %s</title><style>%s</style><header><h1>%s · %s</h1><div class="meta">%s: %s · %s: %s · %s</div><div class="meta">%s</div><div class="chips">'
         % (e(d.get('language', 'en')), e(t['title']), e(d.get('app', '')), CSS, e(t['title']), e(d.get('app', '')), e(t['scope']), e(d.get('scope', '')),
            e(t['date']), e(d['date']), e(t['prev'] + ': ' + data['previous']) if data['previous'] else e(t['first']), e(sev))]
    def row(k, label, items):
        h.append('<div class="chips"><span class="lab">%s</span>' % e(label))
        h.extend('<button class="chip%s" data-k="%s" data-f="%s">%s %d</button>' % (' on' if f == 'all' else '', k, e(f), e(lab), c) for f, lab, c in items)
        h.append('</div>')
    h[-1] = h[-1][:-len('<div class="chips">')]  # rows below carry their own wrappers
    row('s', t['status'], chips)
    h.append('<button class="export">%s</button>' % e(t['export']))
    every = issues + solved  # a filter row shows solved items too, so it counts them
    cnt_all = lambda f: sum(1 for i in every if f(i))
    row('v', t['priority'], [('all', t['all'], len(every))] + [(s, s if s != 'UX' else t['ux'], cnt_all(lambda i, s=s: i.get('severity') == s)) for s in SEV])
    types = sorted({i['type'] for i in issues + solved if i.get('type')})
    if types:
        row('t', t['type'], [('all', t['all'], len(every))] + [(ty, ty, cnt_all(lambda i, ty=ty: i.get('type') == ty)) for ty in types])
    h.append('</header><main>')
    if d['_sheets']:  # each sheet image appears once; screens show their slice of it
        h.append('<style>%s</style>' % ''.join('.sh%d{background-image:url(%s)}' % (sh['_n'], sh['_img']) for sh in d['_sheets'].values()))

    def attrs(i):  # what the filter rows match on
        return 'data-s="%s" data-v="%s" data-t="%s" data-x="%s"' % (e(i['status']), e(i.get('severity', '')), e(i.get('type', '')), '1' if i.get('skipped') else '0')

    def pos(i, s):
        x, y, w, hh = i['box']
        W, H = s['size']
        return x / W * 100, y / H * 100, w / W * 100, hh / H * 100

    uids = {id(i): 's%d' % n for n, i in enumerate(solved, 1)}  # solved items get their own ids next to the issue numbers
    group = None
    for s in d['screens']:
        mine = [i for i in issues if i['screen'] == s['id']]
        fixed = [i for i in solved if i['screen'] == s['id']]
        if s.get('group') and s['group'] != group:
            h.append('<h2 class="group">%s</h2>' % e(s['group']))
        group = s.get('group')
        wide = ' wide' if s['size'][0] > s['size'][1] else ''  # boards and mockups: image across, issues below
        h.append('<section class="screen%s"><h2>%s</h2>' % (wide, e(s.get('name', s['id']))))
        if s.get('intro'):
            h.append('<p class="intro">%s</p>' % e(s['intro']))
        h.append('<div class="shot">')
        if 'sheet' in s:
            sh = d['_sheets'][s['sheet']]
            (SW, SH), (W, H), (ax, ay) = sh['size'], s['size'], s['at']
            pad = margin(sh)  # a section screenshot comes with a margin around the node; widen the sheet by it
            SW, SH, ax, ay = SW + 2 * pad, SH + 2 * pad, ax + pad, ay + pad
            px = ax / (SW - W) * 100 if SW > W else 0
            py = ay / (SH - H) * 100 if SH > H else 0
            h.append('<div class="crop sh%d" role="img" aria-label="%s" style="aspect-ratio:%s/%s;background-size:%.3f%% %.3f%%;background-position:%.3f%% %.3f%%"></div>'
                     % (sh['_n'], e(s.get('name', '')), W, H, SW / W * 100, SH / H * 100, px, py))
        else:
            h.append('<img src="%s" alt="%s">' % (s['_img'], e(s.get('name', ''))))
        for i in mine + fixed:
            if not i.get('box'):
                continue  # no place on the screen: the issue shows in the list only
            x, y, w, hh = pos(i, s)
            cls = 'solved' if i['status'] == 'solved' else e(i.get('severity', 'UX'))
            label = '✓' if i['status'] == 'solved' else i['n']
            uid = uids.get(id(i), i.get('n'))
            if w and hh:
                h.append('<div class="box %s%s" %s data-i="%s" style="left:%.2f%%;top:%.2f%%;width:%.2f%%;height:%.2f%%"></div>' % (cls, ' skipped' if i.get('skipped') else '', attrs(i), uid, x, y, w, hh))
            h.append('<div class="dot %s%s" %s data-i="%s" style="left:%.2f%%;top:%.2f%%">%s</div>' % (cls, ' skipped' if i.get('skipped') else '', attrs(i), uid, x, y, label))
        h.append('</div><ol>')
        for i in mine + fixed:
            st = i['status']
            sevcls = 'solved' if st == 'solved' else e(i.get('severity', 'UX'))
            num = '✓' if st == 'solved' else '%d' % i['n']
            rows = ''.join('<dt>%s</dt><dd>%s</dd>' % (t[k], e(str(i[f]))) for k, f in (('ev', 'evidence'), ('imp', 'impact'), ('fix', 'fix'), ('conf', 'confidence')) if i.get(f))
            sk = i.get('skipped')
            extra = ''
            if st != 'solved':  # only open issues can be skipped
                extra = ' data-key="%s" data-rule="%s" data-title="%s" data-screen="%s"%s' % (
                    e(key(i)), e(i['rule']), e(i.get('title', '')), e(i['screen']), ' data-sk="%s"' % e(json.dumps(sk, ensure_ascii=False)) if sk else '')
            btn = '<button class="skip">%s</button>' % e(t['unskip'] if sk else t['skip']) if st != 'solved' else ''
            why = '<div class="why">%s</div>' % e('%s: %s' % (t['skipped'], sk.get('reason', '') if isinstance(sk, dict) else sk)) if sk else '<div class="why"></div>'
            h.append('<li class="%s%s" %s data-i="%s"%s>%s<span class="n">%s</span> %s <b>%s</b> %s<span class="tag %s">%s</span>%s<dl>%s</dl></li>'
                     % (sevcls, ' skipped' if sk else '', attrs(i), uids.get(id(i), i.get('n')), extra, btn, num, e(i.get('severity', '')), e(i['rule']),
                        e(i.get('title', '')), st, e(t[st]), why, rows))
        if not mine and not fixed:
            h.append('<li data-s="none" style="border:0">%s</li>' % e(t['none']))
        h.append('</ol></section>')
    notes = [(t[k], d.get(f)) for k, f in (('nc', 'not_checked'), ('q', 'questions')) if d.get(f)]
    if notes:  # what the review could not settle, and what only the designer can answer
        h.append('<section class="notes">%s</section>' % ''.join(
            '<h2>%s</h2><ul>%s</ul>' % (e(head), ''.join('<li>%s</li>' % e(x) for x in items)) for head, items in notes))
    if data['not_rechecked']:
        h.append('<p class="meta">%s: %d</p>' % (e(t['nr']), data['not_rechecked']))
    h.append('</main><script>const SK=%s,LB=%s;</script>' % (json.dumps('review-skip|%s|%s' % (d.get('app', ''), d['date'])).replace('<', '\\u003c'),
             json.dumps({k: t[k] for k in ('skip', 'unskip', 'skipped', 'reason')}, ensure_ascii=False).replace('<', '\\u003c')))
    h.append('<script>%s</script><script type="application/json" id="review-data">%s</script></html>'
             % (JS, json.dumps(data, ensure_ascii=False).replace('<', '\\u003c')))
    return ''.join(h)


if __name__ == '__main__':
    print(main(sys.argv[1:]))
