"""Tests for review_html.py. Run: python3 -I skills/design-hagent/scripts/test_review_html.py"""
import json, os, sys, tempfile, unittest, base64

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import review_html  # noqa: E402

PNG = base64.b64decode(  # 1x1 transparent png
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=')


def review(date, issues, screens=('1:1', '1:2')):
    return {
        'app': 'Demo', 'date': date, 'language': 'en', 'scope': 'Flow 1',
        'screens': [{'id': s, 'name': 'Screen ' + s, 'size': [375, 812]} for s in screens],  # image defaults to img/<id>.png
        'issues': issues,
    }


def issue(rule, node, screen='1:1', sev='P2'):
    return {'rule': rule, 'title': rule + ' title', 'severity': sev, 'screen': screen, 'node': node,
            'box': [10, 20, 30, 40], 'evidence': 'e <b>', 'impact': 'i', 'fix': 'f'}


class ReviewHtmlTest(unittest.TestCase):
    def setUp(self):
        self.dir = tempfile.mkdtemp()
        os.makedirs(os.path.join(self.dir, 'img'))
        for s in ('1-1', '1-2', '1-3'):
            open(os.path.join(self.dir, 'img', s + '.png'), 'wb').write(PNG)

    def run_review(self, data, name):
        p = os.path.join(self.dir, name + '.json')
        json.dump(data, open(p, 'w'))
        out = review_html.main([p])
        return out, open(out, encoding='utf-8').read()

    def test_first_review_all_new_with_numbered_dots(self):
        out, html = self.run_review(review('2026-11-01', [issue('DR-001', '1:5', sev='P3'), issue('DR-002', '1:6', sev='P1')]), 'a')
        self.assertTrue(out.endswith('review-2026-11-01.html'))
        data = review_html.read_embedded(out)
        self.assertEqual([i['status'] for i in data['issues']], ['new', 'new'])
        self.assertEqual([(i['n'], i['rule']) for i in data['issues']], [(1, 'DR-002'), (2, 'DR-001')])  # P1 first
        self.assertIn('class="dot', html)
        self.assertIn('data:image/png;base64,', html)
        self.assertNotIn('e <b>', html)  # escaped
        self.assertNotIn('img/1-1.png', html)  # images embedded, not linked

    def test_second_review_marks_new_open_solved_and_not_rechecked(self):
        self.run_review(review('2026-11-01', [issue('DR-001', '1:5'), issue('DR-002', '1:6'),
                                                issue('DR-003', '1:9', screen='1:3')], screens=('1:1', '1:3')), 'a')
        out, html = self.run_review(review('2026-11-08', [issue('DR-001', '1:5'), issue('DR-004', '1:7')]), 'b')
        data = review_html.read_embedded(out)
        st = {i['rule']: i['status'] for i in data['issues']}
        self.assertEqual(st, {'DR-001': 'open', 'DR-004': 'new'})
        self.assertEqual([i['rule'] for i in data['solved']], ['DR-002'])
        self.assertEqual(data['not_rechecked'], 1)  # DR-003 was on a screen not in this scope
        self.assertEqual(data['previous'], 'review-2026-11-01.html')
        self.assertIn('Solved', html)

    def test_same_day_rerun_compares_with_earlier_report_not_itself(self):
        self.run_review(review('2026-11-01', [issue('DR-001', '1:5')]), 'a')
        out1, _ = self.run_review(review('2026-11-08', [issue('DR-001', '1:5')]), 'b')
        out2, _ = self.run_review(review('2026-11-08', []), 'c')
        self.assertEqual(out1, out2)
        data = review_html.read_embedded(out2)
        self.assertEqual(data['previous'], 'review-2026-11-01.html')
        self.assertEqual([i['rule'] for i in data['solved']], ['DR-001'])

    def test_vietnamese_labels(self):
        d = review('2026-11-01', [issue('DR-001', '1:5')]); d['language'] = 'vi'
        _, html = self.run_review(d, 'a')
        self.assertIn('Mới', html)

    def test_issues_on_skipped_screens_carry_forward(self):
        # A covers 1:1 and 1:3, B covers only 1:1, C covers 1:3 again
        self.run_review(review('2026-11-01', [issue('DR-001', '1:5'), issue('DR-003', '1:9', screen='1:3'),
                                                issue('DR-004', '1:8', screen='1:3')], screens=('1:1', '1:3')), 'a')
        self.run_review(review('2026-11-08', [issue('DR-001', '1:5')], screens=('1:1',)), 'b')
        out, _ = self.run_review(review('2026-11-15', [issue('DR-003', '1:9', screen='1:3')], screens=('1:3',)), 'c')
        data = review_html.read_embedded(out)
        self.assertEqual({i['rule']: i['status'] for i in data['issues']}, {'DR-003': 'open'})
        self.assertEqual([i['rule'] for i in data['solved']], ['DR-004'])
        self.assertEqual([i['rule'] for i in data['carried']], ['DR-001'])  # 1:1 not rechecked this time

    def test_bad_input_stops_with_a_message(self):
        bad = [
            dict(review('2026-11-01', [issue('DR-001', '1:5', sev='P0')])),
            dict(review('../x', [])),
            dict(review('2026-11-1', [])),
            dict(review('2026-11-01', [issue('DR-001', '1:5', screen='7:7')])),
            dict(review('2026-11-01', []), screens=[{'id': '1:1', 'size': [0, 812]}]),
            dict(review('2026-11-01', [dict(issue('DR-001', '1:5'), box=[1, 2])])),
        ]
        for n, d in enumerate(bad):
            with self.subTest(n=n), self.assertRaises(SystemExit):
                self.run_review(d, 'bad%d' % n)

    def test_issue_without_box_gets_no_dot_and_text_is_escaped_in_data(self):
        i = issue('DR-001', '1:5'); del i['box']; i['evidence'] = '</script><b>'
        out, html = self.run_review(review('2026-11-01', [i]), 'a')
        self.assertNotIn('class="dot', html)
        self.assertNotIn('</script><b>', html)
        self.assertEqual(review_html.read_embedded(out)['issues'][0]['evidence'], '</script><b>')

    def test_screens_cropped_from_one_sheet_embed_it_once(self):
        open(os.path.join(self.dir, 'img', 'sheet.png'), 'wb').write(PNG)
        d = review('2026-11-01', [issue('DR-001', '1:5')])
        d['sheets'] = [{'id': 's1', 'image': 'img/sheet.png', 'size': [800, 900]}]
        for n, s in enumerate(d['screens']):
            s.update(sheet='s1', at=[n * 425, 40])
        os.remove(os.path.join(self.dir, 'img', '1-1.png'))  # per-screen files are not needed
        out, html = self.run_review(d, 'a')
        self.assertEqual(html.count('data:image/png;base64,'), 1)
        self.assertIn('background-position', html)
        self.assertEqual(review_html.read_embedded(out)['issues'][0]['status'], 'new')

    def test_sheet_margin_solved_from_pixel_size(self):
        # real case: a 10360 x 5860 section came back as 8800 x 5007 px, about 40 units of margin
        self.assertAlmostEqual(review_html.margin({'size': [10360, 5860], 'px': [8800, 5007]}), 40, delta=1)
        self.assertEqual(review_html.margin({'size': [375, 812], 'px': [375, 812]}), 0)
        self.assertEqual(review_html.margin({'size': [375, 812]}), 0)

    def test_bad_sheet_reference_stops(self):
        d = review('2026-11-01', [])
        d['screens'][0].update(sheet='nope', at=[0, 0])
        with self.assertRaises(SystemExit):
            self.run_review(d, 'a')

    def test_missing_image_fails_clearly(self):
        d = review('2026-11-01', [], screens=('9:9',))
        with self.assertRaises(SystemExit):
            self.run_review(d, 'a')

    def test_card_dot_and_box_share_an_id_for_hover_and_click(self):
        out, html = self.run_review(review('2026-11-01', [issue('DR-001', '1:5'), issue('DR-002', '1:6')]), 'a')
        for n in ('1', '2'):
            self.assertEqual(html.count('data-i="%s"' % n), 3)  # box, dot and card
        self.assertIn('mouseenter', html)
        self.assertIn("classList.toggle('sel'", html)

    def test_screens_with_a_group_get_one_heading_per_group(self):
        d = review('2026-11-01', [issue('DR-001', '1:5')], screens=('1:1', '1:2', '1:3'))
        d['screens'][1]['group'] = d['screens'][2]['group'] = 'Suggested direction'
        d['screens'][1]['intro'] = 'Why <this>'
        out, html = self.run_review(d, 'a')
        self.assertEqual(html.count('class="group"'), 1)
        self.assertIn('Why &lt;this&gt;', html)
        self.assertNotIn('screen wide', html)  # portrait screens keep the side by side layout

    def test_priority_and_type_filters(self):
        a, b = issue('DR-001', '1:5', sev='P1'), issue('DR-111', '1:6', sev='UX')
        a['type'], b['type'] = 'Contrast', 'De-slop'
        out, html = self.run_review(review('2026-11-01', [a, b]), 'a')
        self.assertIn('data-k="v" data-f="P1">P1 1<', html)
        self.assertIn('data-k="t" data-f="De-slop">De-slop 1<', html)
        self.assertIn('data-v="P1" data-t="Contrast"', html)  # card, dot and box carry both
        self.assertEqual(html.count('data-t="De-slop"'), 3)  # box, dot and card

    def test_no_type_row_without_types(self):
        out, html = self.run_review(review('2026-11-01', [issue('DR-001', '1:5')]), 'a')
        self.assertIn('data-k="v"', html)
        self.assertNotIn('data-k="t"', html)

    def test_not_checked_and_questions_close_the_report(self):
        d = review('2026-11-01', [issue('DR-001', '1:5')])
        d['language'] = 'vi'
        d['not_checked'] = ['Dark mode <x>']
        d['questions'] = ['Ads?']
        out, html = self.run_review(d, 'a')
        self.assertIn('Chưa kiểm tra được', html)
        self.assertIn('<li>Dark mode &lt;x&gt;</li>', html)
        self.assertLess(html.index('</section>'), html.index('Ads?'))  # after the screens
        out, html = self.run_review(review('2026-11-02', [issue('DR-001', '1:5')]), 'b')
        self.assertNotIn('class="notes"', html)

    def test_every_card_has_a_skip_button(self):
        out, html = self.run_review(review('2026-11-01', [issue('DR-001', '1:5'), issue('DR-002', '1:6')]), 'a')
        self.assertEqual(html.count('<button class="skip"'), 2)
        self.assertIn('localStorage', html)
        self.assertIn('data-k="s" data-f="skipped"', html)

    def test_skipped_issue_renders_skipped_and_leaves_new_count(self):
        a = issue('DR-001', '1:5')
        a['skipped'] = {'by': 'PO', 'reason': 'By design <x>', 'date': '2026-11-01'}
        out, html = self.run_review(review('2026-11-01', [a, issue('DR-002', '1:6')]), 'a')
        self.assertIn('class="P2 skipped"', html)
        self.assertIn('By design &lt;x&gt;', html)
        self.assertIn('data-f="new">New 1<', html)
        self.assertIn('data-f="skipped">Skipped 1<', html)

    def test_skip_carries_to_the_next_review(self):
        a = issue('DR-001', '1:5')
        a['skipped'] = {'by': 'PO', 'reason': 'Not a bug', 'date': '2026-11-01'}
        self.run_review(review('2026-11-01', [a]), 'a')
        out, html = self.run_review(review('2026-11-08', [issue('DR-001', '1:5')]), 'b')
        data = review_html.read_embedded(out)
        self.assertEqual(data['issues'][0]['skipped']['reason'], 'Not a bug')
        self.assertIn('class="P2 skipped"', html)

    def test_page_script_defines_helpers_before_use(self):
        js = review_html.JS  # const in JS is not hoisted: a call before its line throws and kills every handler
        for name in ('same', 'store', 'mark', 'counts', 'apply', 'off'):
            decl = js.find('const %s=' % name) if 'const %s=' % name in js else js.find('function %s(' % name)
            self.assertGreaterEqual(decl, 0, name)
            first_call = js.find(name + '(')
            self.assertLessEqual(decl, first_call, name + ' is used before it is defined')

    def test_second_round_same_day_compares_with_the_first(self):
        self.run_review(review('2026-11-01', [issue('DR-001', '1:5'), issue('DR-002', '1:6')]), 'a')
        d = review('2026-11-01', [issue('DR-001', '1:5')])
        d['round'] = 2
        out, html = self.run_review(d, 'b')
        self.assertTrue(out.endswith('review-2026-11-01-2.html'))
        data = review_html.read_embedded(out)
        self.assertEqual(data['previous'], 'review-2026-11-01.html')
        self.assertEqual([i['status'] for i in data['issues']], ['open'])
        self.assertEqual([i['rule'] for i in data['solved']], ['DR-002'])
        d['round'] = 3  # round 3 compares with round 2, never with itself
        out, html = self.run_review(d, 'c')
        self.assertEqual(review_html.read_embedded(out)['previous'], 'review-2026-11-01-2.html')

    def test_type_and_priority_counts_include_solved(self):
        a = issue('DR-001', '1:5', sev='P1'); a['type'] = 'Contrast'
        self.run_review(review('2026-11-01', [a, issue('DR-002', '1:6')]), 'a')
        b = issue('DR-002', '1:6'); b['type'] = 'Layout'
        out, html = self.run_review(review('2026-11-08', [b]), 'b')
        self.assertIn('data-k="t" data-f="Contrast">Contrast 1<', html)  # the solved one still shows under its type
        self.assertIn('data-k="v" data-f="P1">P1 1<', html)
        self.assertIn('data-k="v" data-f="all">All 2<', html)
        self.assertIn('F[k]=f', review_html.JS)  # chips recount live against the other filters

    def test_landscape_images_use_the_full_width(self):
        d = review('2026-11-01', [issue('DR-001', '1:5')])
        d['screens'][0]['size'] = [1536, 1024]
        out, html = self.run_review(d, 'a')
        self.assertEqual(html.count('class="screen wide"'), 1)


if __name__ == '__main__':
    unittest.main()
