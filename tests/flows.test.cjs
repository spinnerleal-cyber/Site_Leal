const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const root = path.resolve(__dirname,'..');
const read = name => fs.readFileSync(path.join(root,name),'utf8');

class Element {
  constructor(props={}) {
    this.listeners={}; this.attrs={}; this.dataset={}; this.hidden=false;
    this.style={}; this.textContent=''; this.innerHTML=''; this.children=[];
    const classes=new Set();
    this.classList={add:c=>classes.add(c),remove:c=>classes.delete(c),contains:c=>classes.has(c),toggle(c,on){if(on===undefined)on=!classes.has(c);on?classes.add(c):classes.delete(c);return on;}};
    Object.assign(this,props);
  }
  addEventListener(event, fn) {(this.listeners[event]??=[]).push(fn)}
  dispatch(event, props={}) { for(const fn of this.listeners[event]||[])fn({target:this,preventDefault(){},...props}) }
  setAttribute(n,v){this.attrs[n]=String(v)}
  getAttribute(n){return this.attrs[n]??null}
  removeAttribute(n){delete this.attrs[n]}
  hasAttribute(n){return Object.hasOwn(this.attrs,n)}
  replaceChildren(...children){this.children=children}
  querySelector(){return new Element()}
  focus(){}
  scrollIntoView(){}
  reportValidity(){return true}
  setCustomValidity(v){this.validation=v}
}
const configFor = file => JSON.parse(read(file).match(/<script type="application\/json" id="demo-config">([\s\S]*?)<\/script>/)[1]);

test('quote: all languages, whitespace rejected, and valid data only opens a prefilled URL', () => {
  for(const lang of ['pt-BR','es','en','fr']){
    const business=new Element({value:'   '});
    const form=new Element({hidden:true,elements:{business,type:{selectedOptions:[{textContent:'Landing page'}]},idea:{value:'Teste & café'}}});
    form.querySelectorAll=()=>[{nextElementSibling:{textContent:'WhatsApp'}}];
    const contact={href:'https://wa.me/5513981852816'};
    let opened;
    const context={URL,document:{documentElement:{lang},getElementById:()=>form,querySelector:()=>contact},window:{location:{assign:url=>opened=url}}};
    vm.runInNewContext(read('js/quote.js'),context);
    assert.equal(form.hidden,false);
    form.dispatch('submit');assert.ok(business.validation);assert.equal(opened,undefined);
    business.value='Agência de teste';business.dispatch('input');assert.equal(business.validation,'');
    form.dispatch('submit');
    const u=new URL(opened);
    assert.equal(u.hostname,'wa.me');
    assert.match(u.searchParams.get('text'),/Agência de teste/);
    assert.match(u.searchParams.get('text'),/Teste & café/);
    assert.match(u.searchParams.get('text'),/WhatsApp/);
  }
});
for(const file of fs.readdirSync(root).filter(x=>/^demo-.*\.html$/.test(x))){
  test(file+': four languages, localized return URL, simulated action', ()=>{
    const payload=configFor(file), ids={};
    for(const match of read(file).matchAll(/\bid="([^"]+)"/g))ids[match[1]]=new Element();
    ids['demo-config'].textContent=JSON.stringify(payload);
    const trans=[...read(file).matchAll(/data-t="([^"]+)"/g)].map(m=>new Element({dataset:{t:m[1]}}));
    const back=trans.filter(x=>x.dataset.t==='back');
    if(ids.filter)ids.filter.value='all';
    if(ids.date)ids.date.value='2027-12-25';
    if(ids.time)ids.time.value='14:00';
    const document={documentElement:{lang:''},title:'',getElementById:id=>ids[id]||null,querySelectorAll:s=>s==='[data-t]'?trans:back};
    const location={href:'https://example.com/'+file+'?lang=es',search:'?lang=es'};
    const context={URL,URLSearchParams,Intl,Date,document,location,localStorage:{setItem(){},getItem(){return null}},history:{replaceState(a,b,u){location.href=u.href;location.search=u.search}},Option:class{constructor(text,value){this.text=text;this.value=value}},matchMedia:()=>({matches:true})};
    vm.createContext(context);
    vm.runInContext(read('js/demo-strings.js'),context);
    vm.runInContext(read('js/demos.js'),context);
    for(const lang of ['pt-BR','es','en','fr']){
      ids.language.value=lang;ids.language.dispatch('change');
      assert.equal(document.documentElement.lang,lang);
      assert.equal(new URL(location.href).searchParams.get('lang'),lang);
      assert.ok(back.every(a=>a.href===(lang==='pt-BR'?'./':'./'+lang+'/')+'#possibilidades'));
      assert.ok(ids.headline.textContent.length);
      assert.ok(ids.cards.innerHTML.includes('data-item="0"'));
      assert.ok(trans.every(el=>typeof el.textContent==='string'));
    }
    // Simulate selecting a catalog item with the local test DOM.
    ids.cards.dispatch('click',{target:{closest:()=>({dataset:{item:'0'}})}});
    if(payload.config.kind==='shop'){
      assert.equal(ids.submit.disabled,false);
      assert.match(ids.cart.innerHTML,/data-minus="0"/);
      ids.submit.dispatch('click');
      assert.equal(ids.submit.disabled,true);
    } else {
      if(ids.filter){ids.filter.value='rent';ids.filter.dispatch('change');assert.equal(ids.service.children.length,1);}
      ids.booking.dispatch('submit');
    }
    assert.equal(ids.result.hidden,false);
    assert.ok(ids.result.textContent.length>0);
    assert.equal(ids['demo-shell'].hidden,false);
  });
}
test('particle loop cancels outside the experience and on motion pause',()=>{
  let within=true;
  const e=new Element({getBoundingClientRect:()=>({top:within?0:-4700,bottom:within?4500:-1})});
  const s=new Element({getBoundingClientRect:()=>({width:1000,height:800})});
  const ctx={setTransform(){},clearRect(){},beginPath(){},moveTo(){},lineTo(){},stroke(){},fillRect(){}};
  const canvas=new Element({getContext:()=>ctx});
  const motion=new Element();const label=new Element({dataset:{scenes:'a|b|c|d|e'}});
  const map={'.experience':e,'.stage':s,'#particles':canvas,'#scene-label':label,'#scene-number':new Element(),'#reading-progress':new Element(),'.progress-dots':new Element(),'#motion-toggle':motion};
  const chapters=Array.from({length:5},(_,i)=>new Element({offsetTop:800*i,getBoundingClientRect:()=>({top:800*i})}));
  const dots=Array.from({length:5},()=>new Element());
  const rootEl=new Element({scrollHeight:9000});
  const document={documentElement:rootEl,hidden:false,querySelector:q=>map[q],querySelectorAll:q=>q==='.chapter'?chapters:q==='.dot'?dots:[],addEventListener(){}};
  const window=new Element({scrollY:0,innerHeight:800,devicePixelRatio:1,matchMedia:()=>new Element({matches:false})});
  let seq=0;const frames=new Map();
  const context={document,window,localStorage:{getItem(){return null},setItem(){}},performance:{now:()=>100},requestAnimationFrame:fn=>{frames.set(++seq,fn);return seq;},cancelAnimationFrame:i=>frames.delete(i)};
  vm.runInNewContext(read('experience.js'),context);
  assert.equal(frames.size,1);
  motion.dispatch('click');assert.equal(frames.size,0);
  motion.dispatch('click');assert.equal(frames.size,1);
  within=false;window.dispatch('scroll');
  for(const [id,fn]of [...frames]){if(frames.delete(id))fn(200);}
  assert.equal(frames.size,0);
});
