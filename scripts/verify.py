"""Static verification of route integrity, translation output and JS syntax."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit
import re, subprocess, tempfile
root=Path(__file__).resolve().parents[1]
class Page(HTMLParser):
    def __init__(self):
        super().__init__();self.ids=set();self.refs=[];self.demos=set()
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if 'id' in a:
            if a['id'] in self.ids:raise AssertionError('Duplicate ID: '+a['id'])
            self.ids.add(a['id'])
        if 'data-demo-path' in a:self.demos.add(a['data-demo-path'])
        if tag in ['link','a','img','script']:
            v=a.get('href') or a.get('src')
            if v:self.refs.append(v)
files=list(root.glob('*.html'))
assert len(list(root.glob('demo-*.html')))==9
for p in files:
    s=p.read_text(encoding='utf-8');page=Page();page.feed(s)
    for href in page.refs:
        u=urlsplit(href)
        if u.scheme or u.netloc:continue
        target=(root/u.path) if u.path else p
        assert target.is_file(),(p.name,href)
        if target==p and u.fragment:assert u.fragment in page.ids,(p.name,href)
    for js in re.findall(r'<script[^>]*>(.*?)</script>',s,re.S):
        if js.strip():
            with tempfile.NamedTemporaryFile(suffix='.js',mode='w',encoding='utf-8') as f:
                f.write(js);f.flush();subprocess.run(['node','--check',f.name],check=True,capture_output=True)
    if p.name.startswith('index'):
        assert len(page.demos)==9,(p.name,len(page.demos))
        assert 'guilherme.leal0013@gmail.com' in s
        assert 'R$ 397' not in s and 'R$ 797' not in s
    else:
        assert 'demo-request' in s and 'noindex' in s and 'demo-result-cta' in s
        assert 'n/5' in s and 'currency:lang' in s
for js in root.glob('*.js'):subprocess.run(['node','--check',str(js)],check=True)
for lang,headline in [('es','Webs profesionales'),('en','Professional websites'),('fr','Des sites professionnels')]:
    s=(root/f'index-{lang}.html').read_text(encoding='utf-8')
    assert 'data-page-lang="'+lang+'"' in s and '<h1>'+headline in s
assert "analyticsId: ''" in (root/'site-config.js').read_text()
print(f'PASS: {len(files)} HTML pages, nine demo links, references, language pages, JavaScript syntax and analytics disabled.')
