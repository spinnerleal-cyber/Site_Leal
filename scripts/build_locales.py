"""Generate index-es/en/fr.html from the canonical Portuguese index.html.
Run with Python 3 after changing the source copy or dictionary.
"""
from html.parser import HTMLParser
from html import escape, unescape
from pathlib import Path
import re, json

ROOT=Path(__file__).resolve().parents[1]
SOURCE=(ROOT/'index.html').read_text(encoding='utf-8')
DICT=json.loads(re.search(r'const dictionary = (\{.*?\});\n',SOURCE)[1])
BASE='https://spinnerleal-cyber.github.io/Site_Leal/'
class Localize(HTMLParser):
    def __init__(self,lang,index):
        super().__init__(convert_charrefs=True)
        self.lang,self.index=lang,index
        self.out=[]
        self.raw=False
    def t(self,v):
        match=DICT.get(v.strip())
        return v.replace(v.strip(),match[self.index],1) if match else v
    def handle_starttag(self,tag,attrs):
        original=self.get_starttag_text()
        changes={}
        a=dict(attrs)
        if tag in ('script','style'):self.raw=True
        if tag=='html':changes.update(lang=self.lang,**{'data-page-lang':self.lang})
        if a.get('aria-label'):changes['aria-label']=self.t(a['aria-label'])
        if tag=='meta':
            if a.get('name')=='description' or a.get('property') in ('og:title','og:description'):changes['content']=self.t(a['content'])
            if a.get('property')=='og:url':changes['content']=BASE+'index-'+self.lang+'.html'
            if a.get('property')=='og:locale':changes['content']={'es':'es_ES','en':'en_US','fr':'fr_FR'}[self.lang]
        if tag=='link' and a.get('rel')=='canonical':changes['href']=BASE+'index-'+self.lang+'.html'
        for k,v in changes.items():
            original=re.sub(r'(?<![\w-])'+re.escape(k)+r'="[^"]*"',lambda m:k+'="'+escape(v,quote=True)+'"',original,count=1)
        self.out.append(original)
    def handle_startendtag(self,tag,attrs):self.handle_starttag(tag,attrs)
    def handle_endtag(self,tag):
        self.out.append('</'+tag+'>')
        if tag in ('script','style'):self.raw=False
    def handle_data(self,data):self.out.append(data if self.raw else escape(self.t(data),quote=False))
    def handle_entityref(self,name):self.out.append('&'+name+';')
    def handle_charref(self,name):self.out.append('&#'+name+';')
    def handle_comment(self,data):self.out.append('<!--'+data+'-->')
    def handle_decl(self,decl):self.out.append('<!'+decl+'>')
for i,lang in enumerate(['es','en','fr']):
    parser=Localize(lang,i);parser.feed(SOURCE)
    (ROOT/f'index-{lang}.html').write_text(''.join(parser.out),encoding='utf-8')
