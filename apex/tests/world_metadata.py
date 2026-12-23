import unittest

from assemble import world_metadata


TITLE = '<title>old title</title>'
OG = '''<meta content='old og' property = "og:title">'''
TWITTER = '<meta name="twitter:title" content="old twitter" />'
SITE = '<meta property="og:site_name" content="old site">'


def entry(fields):
    return '<html><head>' + fields + '</head><body>unchanged body</body></html>'


class WorldMetadata(unittest.TestCase):
    def test_updates_only_active_field_values(self):
        untouched = (f'<!-- {TITLE}{OG} -->'
                     f'''<script>let ignored = `{TITLE}{OG}`</script>'''
                     f'<template>{TITLE}{OG}</template>'
                     '<link rel="canonical" href="https://water.aquariuslab.org/">'
                     '<meta property="og:image" content="old art">')
        result = world_metadata(entry(untouched + TITLE + OG + TWITTER + SITE), 'one & two', 'aquarius lab')
        expected = (untouched + '<title>one &amp; two</title>'
                    + '''<meta content='one &amp; two' property = "og:title">'''
                    + '<meta name="twitter:title" content="one &amp; two" />'
                    + '<meta property="og:site_name" content="aquarius lab">')
        self.assertEqual(result, entry(expected))

    def test_retains_existing_crlf_and_utf8(self):
        head = '\r\n<meta charset="utf-8">\r\n'
        page = entry(head + TITLE + '\r\n' + OG + TWITTER + SITE).replace('unchanged body', 'café')
        result = world_metadata(page, 'water', 'aquarius lab')
        expected = page.replace('old title', 'water').replace('old og', 'water').replace('old twitter', 'water').replace('old site', 'aquarius lab')
        self.assertEqual(result.encode('utf-8'), expected.encode('utf-8'))

    def test_inserts_missing_site_name_once(self):
        result = world_metadata(entry(TITLE + OG + TWITTER), 'title', 'aquarius lab')
        self.assertEqual(result, entry('<title>title</title>'
                                      '<meta property="og:site_name" content="aquarius lab">\n'
                                      '''<meta content='title' property = "og:title">'''
                                      '<meta name="twitter:title" content="title" />'))

    def test_rejects_missing_duplicate_and_malformed_slots(self):
        valid = TITLE + OG + TWITTER
        for fields in (
            TITLE + OG,
            valid + TITLE,
            valid + "<meta name='og:title' content='different order' />",
            valid + '<meta property="og:title" content="a" content="b">',
            valid + '<meta property="og:title" content>',
            valid + '<meta property="og:title" content=unquoted>',
            valid + '<meta property="OG:TITLE" content="alternate spelling">',
            valid + SITE + SITE,
            '<title/>' + OG + TWITTER,
            '<title>unclosed title' + OG + TWITTER,
        ):
            with self.subTest(fields=fields), self.assertRaises(ValueError):
                world_metadata(entry(fields), 'title', 'aquarius lab')


if __name__ == '__main__':
    unittest.main()
