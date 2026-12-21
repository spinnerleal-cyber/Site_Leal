"""Offline checks of generated pages, metadata, language links and assets."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit, unquote
import collections, json, re, xml.etree.ElementTree as ET
ROOT=Path(__file__).resolve().parents[1]
SITE='https://spinnerleal-cyber.github.io/Site_Leal/'
class Page(HTMLParser):
 def __init__(self, source):
  super().__init__(); self.tags=[];self.feed(source)
 def handle_starttag(self,tag,attrs):self.tags.append((tag,dict(attrs)))
 def handle_startendtag(self,tag,attrs):self.handle_starttag(tag,attrs)
def main():
 paths=sorted(ROOT.glob('demo-*.html'))+[ROOT/'index.html',*(ROOT/lang/'index.html' for lang in ['es','en','fr'])]
 for path in paths:
  source=path.read_text();page=Page(source)
  ids=[a['id'] for _,a in page.tags if 'id' in a]
  assert len(set(ids))==len(ids),f'{path}: duplicate IDs'
  for tag,attrs in page.tags:
   for key in ('href','src'):
    val=attrs.get(key,'');u=urlsplit(val)
    if u.scheme or val.startswith('//'):continue
    if not u.path:
     if u.fragment:assert u.fragment in ids,(path,val)
     continue
    target=(path.parent/unquote(u.path)).resolve()
    assert target.is_relative_to(ROOT),(path,val)
    if target.is_dir():target=target/'index.html'
    assert target.is_file(),(path,val)
  if path.name=='index.html':
   lang=next(a['lang'] for tag,a in page.tags if tag=='html')
   canonical=next(a['href'] for tag,a in page.tags if a.get('rel')=='canonical')
   assert canonical==SITE+('' if lang=='pt-BR' else lang+'/')
   assert len([a for t,a in page.tags if a.get('rel')=='alternate' and 'hreflang' in a])==5
   assert len([a for t,a in page.tags if a.get('property','').startswith('og:')])>=10
   assert len([a for t,a in page.tags if a.get('data-demo-path')])==9
   assert any(a.get('id')=='quote-form' and 'hidden' in a for t,a in page.tags)
   assert any(a.get('data-contact')=='direct' for t,a in page.tags)
   json.loads(re.search(r'<script type="application/ld\+json">(.*?)</script>',source,re.S)[1])
  else:
   assert any(a.get('name')=='robots' and a.get('content')=='noindex' for _,a in page.tags)
   cfg=json.loads(re.search(r'<script type="application/json" id="demo-config">(.*?)</script>',source,re.S)[1])
   assert cfg['config']['items'],path
   assert all(len(i['n'])==len(i['d'])==4 for i in cfg['config']['items']),path
  print('OK',path.relative_to(ROOT))
 assert (ROOT/'assets/og-cover.jpg').stat().st_size>1000
 sitemap=ET.parse(ROOT/'sitemap.xml')
 assert len(sitemap.getroot())==4
 print('13 páginas, links locais, dados e sitemap validados.')
if __name__=='__main__':main()
