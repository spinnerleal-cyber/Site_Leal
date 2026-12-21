import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';
const base=process.env.BASE_URL||'http://127.0.0.1:8080/';
const slugs=['papelaria','lava-rapido','salao','restaurante','imobiliaria','academia','barbearia','loja-roupas','odontologia'];
const languages=['pt-BR','es','en','fr'];
const browser=await chromium.launch({headless:true});
await mkdir('artifacts',{recursive:true});
try {
  for(const viewport of [{width:1280,height:800},{width:390,height:844}]){
    const ctx=await browser.newContext({viewport,reducedMotion:'reduce'});
    const page=await ctx.newPage();
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    // No real communication or data collection in this test.
    await page.route('https://wa.me/**',r=>r.abort());
    await page.route('https://www.googletagmanager.com/**',r=>r.abort());
    for (const lang of languages){
      const file=lang==='pt-BR'?'index.html':'index-'+lang+'.html';
      await page.goto(base+file+'?lang='+lang+'&utm_source=smoke',{waitUntil:'domcontentloaded'});
      assert.equal(await page.locator('html').getAttribute('lang'),lang);
      assert.equal(await page.locator('.portfolio-card:visible').count(),9);
      assert.equal(await page.locator('a[data-demo-path]').first().getAttribute('href').then(s=>new URL(s).searchParams.get('lang')),lang);
      await page.locator('[data-filter="booking"]').click();
      assert.equal(await page.locator('.portfolio-card:visible').count(),5);
      await page.locator('[data-filter="store"]').click();
      assert.equal(await page.locator('.portfolio-card:visible').count(),4);
      await page.locator('[data-filter="all"]').click();
      assert.equal(await page.locator('.portfolio-card:visible').count(),9);
      assert.ok(await page.locator('.portfolio-card img').first().evaluate(el=>el.complete&&el.naturalWidth>0));
      const demo=page.locator('#projeto-restaurante');
      const name=(await demo.locator('h3').innerText()).trim();
      await demo.locator('.quote-demo').click();
      assert.equal(await page.locator('#quote-form [name=business]').inputValue(),name);
      assert.equal(await page.locator('#quote-form [name=type]').inputValue(),'1');
      assert.equal(await page.locator('#quote-form button[value=email]').count(),1);
      assert.equal(await page.locator('.metrics-prompt').count(),0);
      if(lang==='pt-BR'){
        await page.goto(base+file+'?lang='+lang,{waitUntil:'domcontentloaded'});
        await page.screenshot({path:'artifacts/home-'+viewport.width+'.png'});
        await page.locator('#possibilidades').evaluate(el=>el.scrollIntoView({block:'start',behavior:'instant'}));
        await page.locator('.portfolio-card img').evaluateAll(async images=>{for(const img of images)img.loading='eager';await Promise.all(images.map(img=>img.decode()));});
        assert.equal(await page.locator('.mobile-preview').count(),9);
        await page.screenshot({path:'artifacts/portfolio-'+viewport.width+'.png'});
      }
      for(const slug of slugs){
        await page.goto(base+'demo-'+slug+'.html?lang='+lang,{waitUntil:'domcontentloaded'});
        assert.equal(await page.locator('html').getAttribute('lang'),lang);
        const cta=page.locator('.demo-request').first();
        const target=new URL(await cta.getAttribute('href'));
        assert.equal(target.hostname,'wa.me');assert.ok(target.searchParams.get('text').length>20);
        assert.ok((await page.locator('.demo-email').first().getAttribute('href')).includes('guilherme.leal0013@gmail.com'));
        assert.ok(await page.locator('meta[name=robots]').getAttribute('content').then(x=>x.includes('noindex')));
        if(lang==='pt-BR')await page.screenshot({path:'artifacts/'+slug+'-'+viewport.width+'.png'});
        await page.locator('[data-item]').first().click();
        if(await page.locator('#cart').count()){
          assert.ok(await page.locator('#submit').isEnabled());
          await page.locator('#submit').click();
        }else{
          const date=new Date(Date.now()+86400000).toISOString().slice(0,10);
          await page.locator('#date').fill(date);
          await page.locator('#booking button[type=submit]').click();
        }
        assert.ok(await page.locator('#result').isVisible());
        assert.ok(await page.locator('.demo-result-cta').isVisible());
        assert.ok(await page.locator('.demo-result-cta .demo-request').getAttribute('href').then(x=>x.startsWith('https://wa.me/')));
      }
    }
    assert.deepEqual(errors,[]);
    await ctx.close();
  }
  console.log('PASS: four languages, nine demos, desktop/mobile filters, prefill, contextual CTAs, simulations and no JS errors.');
}finally{await browser.close();}
