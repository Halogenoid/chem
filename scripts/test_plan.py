"""Offline regression checks for routing and release protection."""
import unittest
from check_plan import ALL, BASIC, ORGANIC, ANALYTICAL, FORMULAS, check_history, markup, normalize, plan


class Routing(unittest.TestCase):
    def test_release(self):
        self.assertEqual(plan({'CHANGELOG.md', 'dist/history/index.html', 'DEVELOPMENT.md'}), (BASIC, 'none'))
        self.assertEqual(plan({'scripts/history-review.cjs'}), (BASIC, 'none'))

    def test_tokens(self):
        for path, line in [('dist/index.html', '<span class="credit-version">Version 255</span>'),
                           ('dist/organic/index.html', '<script defer src="/assets/language.js?v=123456789abc"></script>'),
                           ('dist/assets/language.js', "fetch('/assets/locale-'+code+'.json?v=123456789abc')")]:
            new = line.replace('255', '256').replace('123456789abc', 'fedcba987654')
            self.assertEqual(normalize(path, line), normalize(path, new))
            self.assertNotEqual(normalize(path, line), normalize(path, new + 'changed'))

    def test_history(self):
        log = '- 1 2026-12-20 A\n- 2 2026-12-21 B\n'
        check_history(log, log + '- 3 2026-12-22 C\n')
        for damaged in (log.splitlines()[0], log.replace('12-20', '12-19')):
            with self.assertRaises(SystemExit):
                check_history(log, damaged)

    def test_prose(self):
        quote = 'dist/analytical/index.html'
        self.assertEqual(markup('<q>A</q>'), markup('<q>B</q>'))
        for tag in ('script', 'style'):
            self.assertNotEqual(markup(f'<{tag}>A</{tag}>'), markup(f'<{tag}>B</{tag}>'))
        self.assertEqual(plan({quote, 'dist/assets/locale-zh.json'}, {quote}),
                         (BASIC + ANALYTICAL + FORMULAS, 'none'))
        self.assertEqual(plan({quote, 'dist/analytical/lab.js'}, {quote})[1], 'focused')

    def test_subjects(self):
        self.assertEqual(plan({'scripts/formula-keys.txt'}), (BASIC + FORMULAS, 'none'))
        self.assertEqual(plan({'dist/analytical/math.js'}), (BASIC + ANALYTICAL + FORMULAS, 'focused'))
        self.assertEqual(plan({'dist/organic/index.html'}), (BASIC + ORGANIC, 'focused'))
        self.assertEqual(plan({'dist/organic/index.html', 'dist/analytical/lab.js'}), (ALL, 'focused'))
        self.assertEqual(plan({'dist/physical/quantum/lesson.js'}), (BASIC + ANALYTICAL + FORMULAS, 'focused'))

    def test_shared_and_unknown(self):
        for paths in (None, {'dist/assets/layout.js'}, {'scripts/check-site.py'}, {'new-dependency'}):
            self.assertEqual(plan(paths), (ALL, 'full'))


if __name__ == '__main__':
    unittest.main()
