#!/usr/bin/env python3
"""Generate the four static, crawlable LealDev pages from one template."""
from pathlib import Path
from html.parser import HTMLParser
from html import escape, unescape
from urllib.parse import urlencode, urlsplit, parse_qs
import json, re

ROOT=Path(__file__).resolve().parents[1]
SITE='https://spinnerleal-cyber.github.io/Site_Leal/'
LOCALES=['pt-BR','es','en','fr']
URLS={'pt-BR':'','es':'es/','en':'en/','fr':'fr/'}
OG_LOCALES=['pt_BR','es_ES','en_US','fr_FR']
TITLES=[
 'Criação de sites em Santos e online | LealDev',
 'Diseño y desarrollo web para empresas | LealDev',
 'Web design and development for businesses | LealDev',
 'Création de sites web pour entreprises | LealDev'
]
DESCRIPTIONS=[
 'Criação de sites profissionais, landing pages, lojas virtuais e sistemas personalizados. Atendimento em Santos, no Brasil e no exterior.',
 'Diseño de webs, landing pages, tiendas online y sistemas a medida. Desde Brasil, servicio online internacional.',
 'Professional websites, landing pages, online stores and custom web systems. Based in Brazil, serving clients worldwide.',
 'Création de sites web, landing pages, boutiques en ligne et systèmes sur mesure. Depuis le Brésil, service international à distance.'
]
data=json.loads((ROOT/'tools/translations.json').read_text())
template=(ROOT/'tools/index.template.txt').read_text()
schema={"@context":"https://schema.org","@type":"Person","name":"Guilherme Leal","jobTitle":"Desenvolvedor web","url":SITE,"worksFor":{"@type":"Organization","name":"LealDev"},"address":{"@type":"PostalAddress","addressLocality":"Santos","addressRegion":"SP","addressCountry":"BR"},"sameAs":["https://github.com/spinnerleal-cyber"],"knowsAbout":["Web development","Web design","E-commerce","Web applications"]}
def seo(lang):
 i=LOCALES.index(lang)
 canonical=SITE+URLS[lang]
 title=TITLES[i]; description=DESCRIPTIONS[i]
 person=dict(schema, url=canonical,jobTitle=['Desenvolvedor web','Desarrollador web','Web developer','Développeur web'][i])
 tags=[
 f'<title>{escape(title)}</title>',
 f'<meta name="description" content="{escape(description)}">',
 f'<link rel="canonical" href="{canonical}">',
 *(f'<link rel="alternate" hreflang="{l}" href="{SITE+URLS[l]}">' for l in LOCALES),
 f'<link rel="alternate" hreflang="x-default" href="{SITE}">',
 '<meta property="og:type" content="website">',
 '<meta property="og:site_name" content="LealDev">',
 f'<meta property="og:locale" content="{OG_LOCALES[i]}">',
 *(f'<meta property="og:locale:alternate" content="{l}">' for l in OG_LOCALES if l!=OG_LOCALES[i]),
 f'<meta property="og:title" content="{escape(title)}">',
 f'<meta property="og:description" content="{escape(description)}">',
 f'<meta property="og:url" content="{canonical}">',
 f'<meta property="og:image" content="{SITE}assets/og-cover.jpg">',
 '<meta property="og:image:width" content="1200">',
 '<meta property="og:image:height" content="630">',
 '<meta property="og:image:alt" content="LealDev — Guilherme Leal">',
 '<meta name="twitter:card" content="summary_large_image">',
 f'<meta name="twitter:title" content="{escape(title)}">',
 f'<meta name="twitter:description" content="{escape(description)}">',
 f'<meta name="twitter:image" content="{SITE}assets/og-cover.jpg">',
 '<script type="application/ld+json">'+json.dumps(person,ensure_ascii=False)+'</script>'
 ]
 return '\n'.join(tags)
class Localizer(HTMLParser):
 def __init__(self, text, lang):
  super().__init__(convert_charrefs=True)
  self.text=text; self.lang=lang; self.idx=LOCALES.index(lang);self.prefix='' if self.idx==0 else '../'
  self.new=[];self.stack=[];self.lines=[0]
  for m in re.finditer('\n',text):self.lines.append(m.end())
 def source_offset(self):
  a,b=self.getpos();return self.lines[a-1]+b
 def tr(self,v):
  return data['texts'].get(v,[v]*3)[self.idx-1] if self.idx else v
 def start(self,tag,attrs,selfclose=False):
  raw=self.get_starttag_text(); start=self.source_offset(); a=dict(attrs)
  def attr(m):
   key,val=m.group(1),unescape(m.group(2))
   if key in ('aria-label','data-open-label','data-close-label'):
    val=self.tr(val)
   elif key=='data-scenes':
    val='|'.join(self.tr(v) for v in val.split('|'))
   elif tag=='html' and key=='lang':
    val=self.lang
   elif key=='href' and val.startswith('__LANG_'):
    target=val.removeprefix('__LANG_').removesuffix('__')
    val=self.prefix+URLS[target] or './'
   elif key=='href' and a.get('data-demo-path'):
    val=self.prefix+a['data-demo-path']+'?lang='+self.lang
   elif key=='href' and a.get('data-contact'):
    contact=a['data-contact']
    message=(data['contacts'][contact][self.idx-1] if contact in data['contacts'] and self.idx else parse_qs(urlsplit(val).query).get('text',[''])[0])
    val='https://wa.me/'+data['whatsapp']+('?' + urlencode({'text':message}) if message else '')
   elif key in ('src','href') and re.match(r'^(?:experience\.|css/|js/|assets/)',val):
    val=self.prefix+val
   return f'{key}="{escape(val,quote=True)}"'
  new=re.sub(r'([\w:-]+)="([^"]*)"',attr,raw)
  if tag=='a' and a.get('data-lang')==self.lang: new=new[:-1]+' aria-current="page">'
  if tag=='html': new=new[:-1]+' data-site-root="'+escape(SITE,quote=True)+'">'
  if new!=raw:self.new.append((start,start+len(raw),new))
  if not selfclose and tag not in ('area','base','br','col','embed','hr','img','input','link','meta','param','source','track','wbr'): self.stack.append((tag,a))
 def handle_starttag(self,tag,attrs): self.start(tag,attrs)
 def handle_startendtag(self,tag,attrs): self.start(tag,attrs,True)
 def handle_endtag(self,tag):
  for i in range(len(self.stack)-1,-1,-1):
   if self.stack[i][0]==tag:
    del self.stack[i:];break
 def handle_data(self,value):
  key=value.strip()
  if not key or not self.idx:return
  if any(a.get('data-lang') or t in ('script','style') for t,a in self.stack):return
  if self.stack and self.stack[-1][1].get('id')=='language-current':new=self.lang.split('-')[0].upper()
  elif key in data['texts']:new=self.tr(key)
  else:return
  if new==key:return
  start=self.source_offset(); end=self.text.find('<',start)
  if end<0:end=len(self.text)
  raw=self.text[start:end]
  m=re.match(r'^(\s*).*?(\s*)$',raw,re.S)
  self.new.append((start,end,m[1]+escape(new,quote=False)+m[2]))
 def output(self):
  self.feed(self.text)
  result=self.text
  for a,b,val in sorted(self.new,reverse=True):result=result[:a]+val+result[b:]
  return result.replace('<!-- SEO -->',seo(self.lang))
def main():
 for lang in LOCALES:
  folder=ROOT/URLS[lang];folder.mkdir(exist_ok=True)
  (folder/'index.html').write_text(Localizer(template,lang).output())
 sitemap=['<?xml version="1.0" encoding="UTF-8"?>','<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">']
 for lang in LOCALES:
  sitemap+=['  <url>',f'    <loc>{SITE+URLS[lang]}</loc>',*(f'    <xhtml:link rel="alternate" hreflang="{l}" href="{SITE+URLS[l]}"/>' for l in LOCALES),f'    <xhtml:link rel="alternate" hreflang="x-default" href="{SITE}"/>','  </url>']
 (ROOT/'sitemap.xml').write_text('\n'.join(sitemap+['</urlset>'])+'\n')
if __name__=='__main__':main()
