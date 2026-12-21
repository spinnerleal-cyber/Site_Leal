(() => {
  'use strict';
  const config=window.LEALDEV_CONFIG||{};
  const lang=()=>document.documentElement.lang||'pt-BR';
  const routes={'pt-BR':'index.html',es:'index-es.html',en:'index-en.html',fr:'index-fr.html'};
  const filters=[...document.querySelectorAll('[data-filter]')];
  const cards=[...document.querySelectorAll('.portfolio-card')];
  const form=document.getElementById('quote-form');
  const query=new URLSearchParams(location.search);
  const setFilter=key=>{
    filters.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===key)));
    cards.forEach(card=>card.hidden=key!=='all'&&!card.dataset.category.split(' ').includes(key));
  };
  filters.forEach(b=>b.addEventListener('click',()=>{setFilter(b.dataset.filter);track('portfolio_filter',{category:b.dataset.filter});}));
  if(location.hash.startsWith('#projeto-'))setFilter('all');
  document.querySelectorAll('.quote-demo,.solution-quote').forEach(a=>a.addEventListener('click',()=>{
    if(!form)return;
    const card=a.closest('.portfolio-card');
    const name=card?.querySelector('h3')?.textContent.trim();
    form.elements.type.value=a.dataset.projectType;
    if(name){if(!form.elements.business.value.trim()||form.elements.business.value===form.dataset.demoName)form.elements.business.value=name;form.dataset.demoName=name;form.dataset.demoSlug=a.dataset.quoteDemo;}
    else{if(form.elements.business.value===form.dataset.demoName)form.elements.business.value='';delete form.dataset.demoName;delete form.dataset.demoSlug;}
    track('quote_start',{demo:a.dataset.quoteDemo||'general'});
  }));
  // Respect explicit URL locale on back links; retain non-identifying campaign tags.
  document.querySelectorAll('[data-t="back"]').forEach(a=>{
    const u=new URL(a.href);
    for(const k of ['utm_source','utm_medium','utm_campaign','utm_content','utm_term'])if(query.has(k))u.searchParams.set(k,query.get(k));
    a.href=u.href;
  });
  // No analytics until a valid property ID is supplied and a visitor accepts.
  const id=String(config.analyticsId||'');
  const enabled=/^G-[A-Z0-9]+$/.test(id);
  let active=false;
  const consentKey='lealdev-analytics-consent';
  function consent(){try{return localStorage.getItem(consentKey)}catch{return null}}
  function save(value){try{localStorage.setItem(consentKey,value)}catch{}}
  function track(event,params={}){
    if(!active||consent()!=='yes')return;
    window.gtag?.('event',event,params);
  }
  window.LealMetrics={track};
  function start(){
    if(!enabled||active)return;
    active=true;
    window['ga-disable-'+id]=false;
    window.dataLayer=window.dataLayer||[];
    window.gtag=function(){window.dataLayer.push(arguments)};
    window.gtag('js',new Date());
    const safePage=new URL(location.pathname,location.origin);
    safePage.searchParams.set('lang',lang());
    for(const k of ['utm_source','utm_medium','utm_campaign','utm_content','utm_term']){
      const v=query.get(k);
      if(v&&/^[\w.-]{1,100}$/.test(v))safePage.searchParams.set(k,v);
    }
    window.gtag('config',id,{page_location:safePage.href,page_title:document.title,allow_google_signals:false,allow_ad_personalization_signals:false,send_page_view:true});
    const script=document.createElement('script');script.async=true;script.src='https://www.googletagmanager.com/gtag/js?id='+encodeURIComponent(id);document.head.append(script);
  }
  const texts={
    'pt-BR':['Podemos usar métricas de navegação para melhorar a vitrine? Não enviamos dados do formulário ou das mensagens.','Aceitar','Recusar','Preferências de métricas'],
    es:['¿Podemos usar métricas de navegación para mejorar la web? No enviamos datos del formulario ni mensajes.','Aceptar','Rechazar','Preferencias de métricas'],
    en:['May we use navigation analytics to improve this site? We do not send form data or messages.','Accept','Decline','Analytics preferences'],
    fr:['Pouvons-nous utiliser des statistiques de navigation pour améliorer le site ? Nous n’envoyons ni données de formulaire ni messages.','Accepter','Refuser','Préférences de statistiques']
  };
  function prompt(){
    document.querySelector('.metrics-prompt')?.remove();
    const t=texts[lang()]||texts['pt-BR'];
    const box=document.createElement('aside');box.className='metrics-prompt';box.setAttribute('aria-label',t[3]);
    const p=document.createElement('p');p.textContent=t[0];box.append(p);
    for(const [i,value] of [[1,'yes'],[2,'no']]){
      const b=document.createElement('button');b.type='button';b.textContent=t[i];
      b.addEventListener('click',()=>{save(value);if(value==='yes'){window['ga-disable-'+id]=false;start()}else window['ga-disable-'+id]=true;box.remove();});box.append(b);
    }
    document.body.append(box);
  }
  if(enabled){
    const b=document.createElement('button');b.type='button';b.className='metrics-settings';b.textContent=(texts[lang()]||texts['pt-BR'])[3];b.addEventListener('click',prompt);document.querySelector('footer')?.append(b);
    if(consent()==='yes')start();else if(consent()==null)prompt();
  }
  document.addEventListener('click',e=>{
    const a=e.target.closest('a');if(!a)return;
    if(a.dataset.demoPath) track('demo_open',{demo:a.dataset.demoPath});
    else if(a.classList.contains('demo-request'))track('quote_request',{channel:'whatsapp',demo:a.dataset.demo||location.pathname.split('/').pop()});
    else if(a.href.startsWith('https://wa.me/'))track('contact_click',{channel:'whatsapp'});
    else if(a.href.startsWith('mailto:'))track('contact_click',{channel:'email'});
  });
})();
