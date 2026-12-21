'use strict';
(() => {
  const source = document.getElementById('demo-config');
  if (!source) return;
  const {config, strings: overrides, art} = JSON.parse(source.textContent);
  const strings = {...DEMO_STRINGS, ...overrides};
  const languages = ['pt-BR', 'es', 'en', 'fr'];
  const $ = id => document.getElementById(id);
  const params = new URLSearchParams(location.search);
  let lang = params.get('lang');
  if (!languages.includes(lang)) {
    try { lang = localStorage.getItem('lealdev-language'); } catch {}
  }
  if (!languages.includes(lang)) lang = 'pt-BR';
  const local = values => values[languages.indexOf(lang)];
  const t = key => local(strings[key]);
  const money = value => new Intl.NumberFormat(lang,{style:'currency',currency:'BRL'}).format(value);
  const quantities = config.items.map(() => 0);
  const isShop = config.kind === 'shop';
  let selected = 0, receipt = null, finished = false;
  const escape = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function updateLocation() {
    const url = new URL(location.href);
    url.searchParams.set('lang',lang);
    history.replaceState(null,'',url);
    try { localStorage.setItem('lealdev-language',lang); } catch {}
    const prefix = lang === 'pt-BR' ? './' : './'+lang+'/';
    document.querySelectorAll('a[data-t="back"]').forEach(link => link.href = prefix+'#possibilidades');
  }
  function matches(item) { return !$('filter') || $('filter').value === 'all' || $('filter').value === item.category; }
  function cardMarkup(item,i) {
    const graphic = art[item.icon]
      ? '<svg class="product-art" viewBox="0 0 240 200" aria-hidden="true">'+art[item.icon]+'</svg>'
      : '<div class="service-icon" aria-hidden="true">'+escape(item.icon)+' /</div>';
    return '<article class="card"'+(!matches(item)?' hidden':'')+'>'+graphic+
      '<div class="card-body"><h3>'+escape(local(item.n))+'</h3><p>'+escape(local(item.d))+'</p>'+
      (item.duration?'<p>'+item.duration+' '+escape(t('min'))+'</p>':'')+
      '<span class="price">'+(config.showPrices?escape(money(item.p)):'')+'</span>'+
      '<button class="btn" type="button" data-item="'+i+'" aria-label="'+escape(t(isShop?'add':'select')+': '+local(item.n))+'">'+escape(t(isShop?'add':'select'))+'</button></div></article>';
  }
  function renderCart(focus) {
    const total = quantities.reduce((sum,quantity,i) => sum+quantity*config.items[i].p,0);
    const count = quantities.reduce((sum,quantity) => sum+quantity,0);
    $('cart').innerHTML = count ? config.items.map((item,i) => quantities[i]?
      '<div class="cart-line"><div><strong>'+escape(local(item.n))+'</strong><div>'+escape(money(item.p*quantities[i]))+'</div></div>'+
      '<div class="qty"><button type="button" data-minus="'+i+'" aria-label="'+escape(t('remove')+': '+local(item.n))+'">−</button>'+
      '<span>'+quantities[i]+'</span><button type="button" data-plus="'+i+'" aria-label="'+escape(t('increase')+': '+local(item.n))+'">+</button></div></div>':'').join('')
      : '<p>'+escape(t('empty'))+'</p>';
    $('total').textContent=money(total);
    $('submit').disabled=!count;
    $('cart-jump').hidden=!count;
    $('cart-jump').textContent=t('cart')+' ('+count+')';
    if ($('cart-status')) $('cart-status').textContent=t('cart')+': '+count+' · '+money(total);
    // Replacing cart HTML must not discard keyboard focus.
    if (focus) {
      const control = $('cart').querySelector(focus);
      if (control) control.focus({preventScroll:true});
      else {
        const fallback = $('cart').querySelector('button') || $('cards').querySelector('button');
        if (fallback) fallback.focus({preventScroll:true});
      }
    }
  }
  function renderBooking() {
    const service=$('service');
    let options=config.items.map((item,i)=>({item,i})).filter(({item})=>matches(item));
    if (!options.some(({i})=>i===selected)) selected=options[0].i;
    service.replaceChildren(...options.map(({item,i})=>new Option(local(item.n),String(i))));
    service.value=String(selected);
    $('total').textContent=money(config.items[selected].p);
  }
  function showResult() {
    const el=$('result');
    el.hidden=!finished;
    if (!finished) { el.textContent=''; return; }
    const date = receipt && new Intl.DateTimeFormat(lang,{dateStyle:'medium',timeZone:'UTC'}).format(new Date(receipt.date+'T00:00:00Z'));
    el.textContent=isShop?t('done'):t('confirmed')+' '+local(config.items[receipt.i].n)+' · '+date+' · '+receipt.time;
  }
  function render() {
    document.documentElement.lang=lang;
    document.title=local(config.name)+' | LealDev';
    $('language').value=lang;
    $('language').setAttribute('aria-label',t('lang'));
    document.querySelectorAll('[data-t]').forEach(el=>el.textContent=t(el.dataset.t));
    for (const key of ['brand','eyebrow','headline','intro','section-title']) {
      $(key).textContent=local(key==='brand'?config.name:key==='section-title'?config.section:config[key]);
    }
    $('cards').innerHTML=config.items.map(cardMarkup).join('');
    if (isShop) renderCart(); else renderBooking();
    showResult();
    updateLocation();
  }
  $('language').addEventListener('change',e=>{lang=e.target.value;render();});
  $('cards').addEventListener('click',event=>{
    const button=event.target.closest('[data-item]');
    if (!button) return;
    const i=Number(button.dataset.item);
    finished=false;
    if (isShop) { quantities[i]++; renderCart(); showResult(); }
    else {
      selected=i;renderBooking();showResult();
      $('action').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
      $('service').focus({preventScroll:true});
    }
  });
  if (isShop) {
    $('cart').addEventListener('click',event=>{
      const button=event.target.closest('[data-minus],[data-plus]');
      if (!button) return;
      const minus=button.hasAttribute('data-minus');
      const i=Number(minus?button.dataset.minus:button.dataset.plus);
      quantities[i]=Math.max(0,quantities[i]+(minus?-1:1));
      finished=false;
      renderCart('['+(minus?'data-minus':'data-plus')+'="'+i+'"]');
      showResult();
    });
    $('submit').addEventListener('click',()=>{
      if (!quantities.some(Boolean)) return;
      quantities.fill(0);finished=true;renderCart();showResult();
      $('result').setAttribute('tabindex','-1');$('result').focus({preventScroll:true});
    });
  } else {
    function setMinDate() {
      const now=new Date();
      $('date').min=[now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-');
    }
    setMinDate();
    $('service').addEventListener('change',e=>{selected=Number(e.target.value);finished=false;renderBooking();showResult();});
    $('booking').addEventListener('input',()=>{finished=false;showResult();});
    $('booking').addEventListener('submit',e=>{
      e.preventDefault();setMinDate();
      if (!$('booking').reportValidity()) return;
      receipt={i:selected,date:$('date').value,time:$('time').value};
      finished=true;showResult();
    });
    if ($('filter')) $('filter').addEventListener('change',()=>{finished=false;render();});
  }
  render();
  $('demo-shell').hidden=false;
  $('demo-loading').hidden=true;
})();
