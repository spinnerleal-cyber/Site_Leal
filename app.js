'use strict';
// Configure apenas com o número do proprietário, incluindo 55 e DDD (somente dígitos).
const WHATSAPP_NUMBER = '5513981852816';
const defaultMessage = 'Olá, Guilherme! Vi seu site e gostaria de saber mais sobre o desenvolvimento de um site para meu negócio.';
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
document.documentElement.classList.add('js');
const contactDialog=document.querySelector('#contact-dialog');
document.querySelectorAll('[data-whatsapp]').forEach(button => {
  button.addEventListener('click', () => {
    if (!/^55\d{10,11}$/.test(WHATSAPP_NUMBER)) {contactDialog.showModal(); return;}
    const message=button.dataset.message || defaultMessage;
    window.open('https://wa.me/'+WHATSAPP_NUMBER+'?text='+encodeURIComponent(message),'_blank','noopener,noreferrer');
  });
});
contactDialog.addEventListener('click',event=>{if(event.target===contactDialog) contactDialog.close();});
const toggle=document.querySelector('.menu-toggle'), nav=document.querySelector('#nav');
toggle.addEventListener('click',()=>{const open=nav.classList.toggle('open');toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',open?'Fechar menu':'Abrir menu');});
nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-label','Abrir menu');}));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')) {nav.classList.remove('open');toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-label','Abrir menu');toggle.focus();}});
const scenes=[
 {caption:'SITES INSTITUCIONAIS',url:'seusite.com.br',html:'<div class="screen screen-institution"><div class="screen-nav">Forma.<span>SOBRE &nbsp; SERVIÇOS &nbsp; CONTATO</span></div><div class="screen-content-main"><div><h4>Conecte sua<br>marca ao mundo.</h4><small>Uma experiência digital autêntica.</small><em>Conheça a empresa</em></div><div class="screen-shape"><div class="shape-core"></div></div></div></div>'},
 {caption:'CATÁLOGOS DIGITAIS',url:'sualoja.com.br',html:'<div class="screen screen-store"><div class="screen-nav">Bela Loja<span>PRODUTOS &nbsp; CARRINHO</span></div><div class="screen-content-main"><div><h4>Escolha seu<br>favorito.</h4><small>Novidades para você.</small><em>Ver catálogo</em></div><div class="product-icon">✿</div></div><div class="mini-products"><div>✿<span>Produto 01</span></div><div>♧<span>Produto 02</span></div><div>♥<span>Produto 03</span></div></div></div>'},
 {caption:'LANDING PAGES',url:'suaoferta.com.br',html:'<div class="screen screen-landing"><div class="screen-nav">Impulse<span>BENEFÍCIOS &nbsp; CONTATO</span></div><div class="screen-content-main"><div><h4>Vá além do<br>esperado.</h4><small>Conheça uma nova possibilidade.</small><em>Quero saber mais</em></div><div class="landing-graphic"><div></div></div></div></div>'},
 {caption:'SISTEMAS PERSONALIZADOS',url:'seusistema.com.br',html:'<div class="screen screen-system"><div class="screen-side"><b>● Painel</b><span>Visão geral</span><span>Agenda</span><span>Clientes</span><span>Serviços</span></div><div class="screen-dashboard"><h4>Olá, boas-vindas!</h4><small>Veja seus agendamentos.</small><div class="dashboard-stats"><div>Hoje<span>Agenda</span></div><div>Clientes<span>Cadastros</span></div><div>Serviços<span>Consulta</span></div></div><div class="dash-list"><div>09:00 · Atendimento <b>Agendado</b></div><div>11:00 · Atendimento <b>Pendente</b></div><div>14:30 · Atendimento <b>Agendado</b></div></div></div></div>'}
];
const screen=document.querySelector('#screen-content'), display=document.querySelector('#display'), scene=document.querySelector('.scene'), steps=[...document.querySelectorAll('.step')];
let active=-1;
function showScene(index){if(index===active)return; active=index;const s=scenes[index];screen.innerHTML=s.html;document.querySelector('#screen-address').textContent=s.url;document.querySelector('#visual-counter').textContent=String(index+1).padStart(2,'0');document.querySelector('#visual-caption').textContent=s.caption;steps.forEach((el,i)=>el.classList.toggle('active',i===index));}
showScene(0);
const revealNodes=document.querySelectorAll('.reveal');
if('IntersectionObserver' in window&&!reduced){const revealObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('visible');revealObserver.unobserve(entry.target);}}),{threshold:.10,rootMargin:'0px 0px -3% 0px'});revealNodes.forEach(el=>revealObserver.observe(el));}else{revealNodes.forEach(el=>el.classList.add('visible'));}
let ticking=false;
function update(){
const vh=window.innerHeight,y=window.scrollY,total=document.documentElement.scrollHeight-vh;
document.querySelector('#reading-progress').style.transform='scaleX('+Math.max(0,Math.min(1,total>0?y/total:0))+')';
const focus=vh*(window.innerWidth<=760?.74:.55);
let nearest=0,best=Infinity;
steps.forEach((el,i)=>{const r=el.getBoundingClientRect();const dist=Math.abs((r.top+r.height/2)-focus);if(dist<best){best=dist;nearest=i;}});
showScene(nearest);
if(!reduced){const r=steps[nearest].getBoundingClientRect(),progress=Math.max(-1,Math.min(1,(focus-r.top-r.height/2)/(r.height*.62)));display.style.setProperty('--rx',(8-progress*10)+'deg');display.style.setProperty('--ry',(-13+progress*25)+'deg');display.style.setProperty('--rz',(-4+progress*7)+'deg');display.style.setProperty('--ty',(progress*-9)+'px');}
ticking=false;
}
function onScroll(){if(!ticking){requestAnimationFrame(update);ticking=true;}}
window.addEventListener('scroll',onScroll,{passive:true});window.addEventListener('resize',onScroll,{passive:true});update();
if(!reduced&&window.matchMedia('(pointer:fine)').matches){const art=document.querySelector('.hero-art');art.addEventListener('pointermove',e=>{const r=art.getBoundingClientRect();scene.style.setProperty('--hero-y',((e.clientX-r.left-r.width/2)/r.width*13)+'deg');scene.style.setProperty('--hero-x',((r.top+r.height/2-e.clientY)/r.height*10)+'deg');});art.addEventListener('pointerleave',()=>{scene.style.setProperty('--hero-y','0deg');scene.style.setProperty('--hero-x','0deg');});}
document.querySelector('#year').textContent=String(new Date().getFullYear());
