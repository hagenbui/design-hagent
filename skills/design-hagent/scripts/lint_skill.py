#!/usr/bin/env python3
"""Checks that keep the skills small and their pointers true. Run: python3 skills/design-hagent/scripts/lint_skill.py"""
import pathlib, re, sys

SK = pathlib.Path(__file__).resolve().parent.parent
BUDGET = {  # characters; raise one only with the designer's OK
    'SKILL.md': 10500, 'MIGRATIONS.md': 6000,  # a SKILL.md is measured without its front matter
    'rules/layout.md': 8000, 'rules/parts.md': 15000, 'rules/type.md': 6500, 'rules/patterns.md': 9500,
    'references/done-check.md': 7000, 'references/fork.md': 8500,
    # the step skills, next to this one; their guides stay in this skill's folder
    '../start-app/SKILL.md': 2500, '../draw-screens/SKILL.md': 3000, '../build-components/SKILL.md': 3000,
    '../check-work/SKILL.md': 3500, '../review-ux/SKILL.md': 7500,
}
STEPS = [SK / n for n in BUDGET if n.startswith('../')]
errors = []
for name, limit in BUDGET.items():
    t = (SK / name).read_text()
    n = len(t.split('\n---\n', 1)[-1] if name.endswith('SKILL.md') else t)
    if n > limit: errors.append(f'{name}: {n} characters, budget {limit}')

for f in STEPS:  # a step skill is named after its folder
    if f'name: "{f.parent.name}"' not in f.read_text().split('\n---\n')[0]: errors.append(f'{f.parent.name}/SKILL.md: name is not {f.parent.name}')

docs = [SK / 'SKILL.md', *STEPS, SK / 'MIGRATIONS.md', *sorted((SK / 'rules').glob('*.md')), *sorted((SK / 'references').glob('*.md'))]
for d in docs:  # every file a doc points to exists
    for ref in set(re.findall(r'\b((?:references|rules|scripts)/[\w.-]+\.(?:md|js|py))', d.read_text())):
        if not (SK / ref).exists(): errors.append(f'{d.parent.name}/{d.name}: points to missing {ref}')

seen = {}
for f in sorted((SK / 'rules').glob('*.md')):  # one home per rule number
    for rid in re.findall(r'^### (\d+\.\d+)', f.read_text(), re.M):
        if rid in seen: errors.append(f'rule {rid} is in {seen[rid]} and {f.name}')
        seen[rid] = f.name

table = ''.join(f.read_text() for f in [SK / 'SKILL.md', *STEPS])
for f in [*(SK / 'rules').glob('*.md'), *(SK / 'references').glob('*.md')]:  # no guide is unreachable from the skill files
    if f'{f.parent.name}/{f.name}' not in table and f.name not in ('review-rules.md', 'review-report.md'):
        errors.append(f'no SKILL.md points to {f.parent.name}/{f.name}')

loader = (SK / 'scripts/done-check-loader.js').read_text()
for word in ('ROOT_ID', 'APP_PREFIX', 'EXPECTED'):  # the Stop hook looks for the first two
    if word not in loader: errors.append(f'loader lacks {word}')

import json
builder = (SK / 'scripts/component-page.js').read_text()  # every rule link on a component page points at a real heading
slug = lambda h: re.sub(r'\s+', '-', re.sub(r'[^\w\s-]', '', h.strip().lower()))
for rid, (title, file, anchor) in json.loads(re.search(r'^const RULES = (\{.*\});$', builder, re.M).group(1)).items():
    heads = [slug(h) for h in re.findall(r'^#+ (.*)$', (SK / file).read_text(), re.M)]
    if anchor not in heads: errors.append(f'component-page.js: rule {rid} points at {file}#{anchor}, no such heading')
for rid in seen:
    if f'"{rid}":' not in builder: errors.append(f'component-page.js: rule {rid} is missing from the rule index')

script = (SK / 'scripts/done-check.js').read_text()
for line in ("const ROOT_ID = 'SET_ME';", "const APP_PREFIX = '';"):  # the loader fills in exactly these two lines
    if script.count(line) != 1: errors.append(f'done-check.js must hold exactly one line: {line}')

print('\n'.join(errors) if errors else f'lint ok: {len(docs)} docs, {len(seen)} rule numbers')
sys.exit(1 if errors else 0)
