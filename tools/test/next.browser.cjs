/* Real browser checks for Astral Next with an isolated HTTP server and API fixtures. */
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const http = require('node:http');
const path = require('node:path');
const {chromium} = require('playwright');
const root = path.resolve(__dirname,'../..');
const prefix = '/myTierAnime/';
const live = process.argv.includes('--live');
const mime = {
  '.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript',
  '.json':'application/json','.webmanifest':'application/manifest+json',
  '.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png','.woff2':'font/woff2'
};

async function serve(req,res) {
  const url = new URL(req.url,'http://127.0.0.1');
  if (!url.pathname.startsWith(prefix)) { res.writeHead(404).end(); return; }
  const relative = decodeURIComponent(url.pathname.slice(prefix.length)) || 'index.html';
  const file = path.resolve(root,relative);
  if (!file.startsWith(root+path.sep)) { res.writeHead(404).end(); return; }
  try {
    const body = await fs.readFile(file);
    res.writeHead(200,{'Content-Type':mime[path.extname(file)] || 'application/octet-stream'}).end(body);
  } catch { res.writeHead(404).end(); }
}

const fixtures = [{
  id:177, title:{english:'<img src=x onerror=alert(1)> Future Story'}, episodes:null, duration:null,
  coverImage:{large:'javascript:alert(1)'}, format:'TV',
},{
  id:1462, title:{english:'Catalog Film'}, episodes:1, duration:95, format:'MOVIE',
}];

(async()=>{
  const server = live ? null : http.createServer(serve);
  if (server) await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const base = live ? 'https://geraltschwarzenegger-svg.github.io'+prefix : 'http://127.0.0.1:'+server.address().port+prefix;
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE || '/usr/bin/chromium',args:['--no-sandbox']});
  try {
    for (const viewport of [{width:1440,height:900},{width:390,height:844}]) {
      const mobile = viewport.width < 600;
      const ctx = await browser.newContext({viewport,isMobile:mobile,hasTouch:mobile,deviceScaleFactor:mobile?2:1,reducedMotion:mobile?'reduce':'no-preference'});
      const page = await ctx.newPage(), errors = [];
      if (!mobile) await page.addInitScript(()=>localStorage.setItem('anime-tierlist-quality-v1','detail'));
      page.on('pageerror',error=>errors.push(error.message));
      await page.addInitScript(()=>{
        window.violations=[];
        document.addEventListener('securitypolicyviolation',event=>window.violations.push(event.effectiveDirective));
      });
      await page.route('https://graphql.anilist.co/',async route=>{
        const headers = {'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'content-type,accept'};
        if (route.request().method() === 'OPTIONS') {
          await route.fulfill({status:204,headers:{...headers,'Access-Control-Allow-Methods':'POST, OPTIONS'}});
        } else if (route.request().postDataJSON().variables.search === 'fallback') {
          await route.fulfill({status:503,headers});
        } else await route.fulfill({json:{data:{Page:{media:fixtures}}},headers});
      });
      await page.route('https://shikimori.io/api/animes**',route=>{
        const url = new URL(route.request().url());
        const headers = {'Access-Control-Allow-Origin':'*'};
        const anime = {id:52991,name:'Sousou no Frieren',russian:'Фрирен',kind:'tv',episodes:28,aired_on:'2023-09-29'};
        return route.fulfill({headers,json:url.search ? [anime] : {...anime,duration:24}});
      });
      await page.goto(base+'?release=5.4.0',{waitUntil:'domcontentloaded'});
      await page.waitForFunction(()=>window.AstravaNext && document.querySelectorAll('#board .card').length === 81);
      assert.match(await page.locator('.release-version').textContent(),/V5\.4\.0/);
      const click = locator => mobile ? locator.tap() : locator.click();
      await click(page.locator('#asOpen'));
      assert.equal(await page.locator('#asStudio .anext-bento-card').count(),6);
      const fx = page.locator('[data-anext-ultra]');
      await click(fx);
      assert.equal(await fx.getAttribute('aria-pressed'),'true');
      assert.equal(await page.locator('body').evaluate(node=>node.classList.contains('anext-ultra')),!mobile);
      await click(page.locator('#asStudio [data-world="ember"]'));
      assert.equal(await page.evaluate(()=>AstravaNext.audio.world),'ember');
      if (!mobile) {
        await click(page.locator('[data-anext-audio]'));
        await page.waitForFunction(()=>AstravaNext.audio.enabled);
        assert.match(await page.evaluate(()=>AstravaNext.audio.getWorldLabel()),/очаг/);
        await click(page.locator('[data-anext-audio]'));
        await page.waitForFunction(()=>!AstravaNext.audio.enabled && !AstravaNext.audio.noiseSource);
      }
      await click(page.locator('[data-anext-gacha]'));
      const deck = page.locator('.anext-gacha-dialog[open]');
      await deck.waitFor();
      assert.match(await deck.locator('[data-gacha-status]').textContent(),/1 из 81/);
      assert.equal(await deck.locator('.anext-gacha-credit').textContent(),'made in Exovance');
      assert.equal(await deck.locator('.anext-gacha-back-made').textContent(),'Made in Exovance');
      assert.equal(await deck.locator('.anext-gacha-back-brand').textContent(),'ASTRAVA');
      assert.equal(await deck.locator('[data-gacha-serial]').textContent(),'001 / 081');
      assert.equal(await deck.locator('[data-gacha-pips]').textContent(),'✦✦✦✦✦✦✦✦');
      assert.equal(await deck.locator('[data-gacha-footer-rarity]').textContent(),'АБСОЛЮТНАЯ');
      const kanji=deck.locator('[data-gacha-kanji]');
      assert.equal(await kanji.textContent(),'神話・極上');
      assert.equal(await kanji.evaluate(async ink=>{
        const fonts=await document.fonts.load('700 20px "Astrava Ink"',ink.textContent);
        return fonts.some(font=>font.status==='loaded');
      }),true);
      const motion=deck.locator('[data-gacha-motion]');
      const floating=deck.locator('.anext-gacha-motion');
      const tilt=()=>floating.evaluate(node=>getComputedStyle(node).transform);
      const sparks=deck.locator('.anext-gacha-sparks');
      const sparkPixels=()=>sparks.evaluate(canvas=>{
        const pixels=canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data;
        return pixels.some((value,i)=>i%4===3 && value>0);
      });
      const flame=deck.locator('.anext-gacha-front .anext-gacha-flame');
      const flameAnimation=()=>flame.evaluate(node=>getComputedStyle(node).animationName);
      const headline=deck.locator('[data-gacha-title]');
      const leadLetter=headline.locator('.anext-char').first();
      const titleMotion=()=>leadLetter.evaluate(letter=>getComputedStyle(letter).animationName);
      const holographicLettering='holo-text-shimmer, exovance-letter-float';
      assert.equal(await headline.textContent(),'Violet Evergarden');
      assert.equal(await headline.getAttribute('aria-label'),'Violet Evergarden');
      assert.equal(await titleMotion(),mobile?'none':holographicLettering);
      const rims=deck.locator('.anext-gacha-bezel');
      const rimAnimations=()=>rims.evaluateAll(nodes=>nodes.map(node=>getComputedStyle(node,'::before').animationName));
      const rimSweep=['exovance-rim-sweep','exovance-rim-sweep'];
      const rimStill=['none','none'];
      assert.deepEqual(await rimAnimations(),mobile?rimStill:rimSweep);
      assert.equal(await deck.locator('.anext-gacha-gems i').count(),8);
      const poster=deck.locator('[data-gacha-art] img');
      const posterDetail=await poster.evaluate(async image=>{
        await image.decode();
        return [image.naturalWidth,image.naturalHeight,getComputedStyle(image).objectFit];
      });
      assert.deepEqual(posterDetail,[700,990,'scale-down']);
      assert.equal(await motion.isDisabled(),false);
      assert.equal((await tilt())==='none',mobile);
      assert.equal(await flameAnimation(),mobile?'none':'anext-flame');
      if (!mobile) {
        const before=await tilt();
        await page.waitForFunction(()=>{
          const canvas=document.querySelector('.anext-gacha-sparks');
          const size=canvas.getBoundingClientRect();
          return canvas.width>size.width*.8 && canvas.height>size.height*.8;
        });
        assert.equal(await sparkPixels(),true);
        const depth=await deck.evaluate(dialog=>{
          const z=selector=>new DOMMatrix(getComputedStyle(dialog.querySelector(selector)).transform).m43;
          return [
            getComputedStyle(dialog.querySelector('.anext-gacha-front')).transformStyle,
            z('.anext-gacha-window'),z('.anext-gacha-ink'),z('.anext-gacha-sparks'),
            z('.anext-gacha-front .anext-gacha-bezel'),z('.anext-gacha-bottom')
          ];
        });
        assert.deepEqual(depth,['preserve-3d',-20,6,9,13,28]);
        assert.equal(await deck.locator('.anext-gacha-prism').evaluate(node=>getComputedStyle(node).mixBlendMode),'color-dodge');
        const flameOffset=deck.locator('#anext-flame-filter feOffset');
        const offset=await flameOffset.getAttribute('dy');
        await page.waitForFunction(previous=>document.querySelector('#anext-flame-filter feOffset').getAttribute('dy')!==previous,offset);
        await page.waitForFunction(value=>getComputedStyle(document.querySelector('.anext-gacha-motion')).transform!==value,before);
        const cardBounds=await deck.locator('[data-gacha-card]').boundingBox();
        await page.mouse.move(cardBounds.x+cardBounds.width*.7,cardBounds.y+cardBounds.height*.3);
        await page.waitForFunction(()=>document.querySelector('[data-gacha-card]').classList.contains('is-rim-lit'));
        await page.waitForFunction(()=>{
          const style=document.querySelector('.anext-gacha-motion').style;
          return parseFloat(style.getPropertyValue('--ry'))>2 && parseFloat(style.getPropertyValue('--rx'))>2;
        });
        await page.waitForFunction(()=>parseFloat(getComputedStyle(document.querySelector('.anext-gacha-ink')).opacity)>.7);
        const lit=await rims.first().evaluate(node=>{
          const light=getComputedStyle(node,'::after');
          return {opacity:light.opacity,background:light.backgroundImage};
        });
        assert.equal(lit.opacity,'0.84');
        const phases=await leadLetter.evaluate(letter=>{
          const animations=letter.getAnimations();
          const wave=animations.find(item=>item.animationName==='exovance-letter-float');
          const shimmer=animations.find(item=>item.animationName==='holo-text-shimmer');
          wave.pause();
          shimmer.pause();
          wave.currentTime=0;
          shimmer.currentTime=0;
          const start={glow:getComputedStyle(letter).filter,tint:getComputedStyle(letter).backgroundPosition};
          wave.currentTime=1300;
          shimmer.currentTime=5700;
          const end=getComputedStyle(letter);
          const peak={glow:end.filter,tint:end.backgroundPosition,transform:end.transform,colors:end.backgroundImage};
          wave.play();
          shimmer.play();
          return {start,peak,duration:shimmer.effect.getTiming().duration};
        });
        assert.equal(phases.duration,6250);
        assert.notEqual(phases.start.glow,phases.peak.glow,'archive lettering brightens at the crest of its wave');
        assert.notEqual(phases.start.tint,phases.peak.tint,'the spectrum moves through the glyphs');
        for(const color of ['255, 224, 140','155, 242, 255','255, 170, 235'])assert.ok(phases.peak.colors.includes(color));
        assert.notEqual(phases.peak.transform,'matrix(1, 0, 0, 1, 0, 0)');
        assert.notEqual(await headline.locator('.anext-char').nth(1).evaluate(letter=>getComputedStyle(letter).animationDelay),
          await leadLetter.evaluate(letter=>getComputedStyle(letter).animationDelay));
        await page.mouse.move(cardBounds.x+cardBounds.width*.27,cardBounds.y+cardBounds.height*.7);
        await page.waitForFunction(previous=>getComputedStyle(document.querySelector('.anext-gacha-bezel'),'::after').backgroundImage!==previous,lit.background);
        await page.waitForFunction(()=>{
          const motion=document.querySelector('.anext-gacha-motion');
          const art=new DOMMatrix(getComputedStyle(motion.querySelector('.anext-gacha-art')).transform);
          const title=new DOMMatrix(getComputedStyle(motion.querySelector('.anext-gacha-bottom')).transform);
          return parseFloat(motion.style.getPropertyValue('--ry')) < -2 && art.m41 > 2 && title.m41 < -1;
        });
        await page.waitForFunction(()=>!document.querySelector('[data-gacha-card]').classList.contains('is-rim-lit'));
        await page.mouse.move(2,2);
        await click(motion);
        assert.equal(await tilt(),'none');
        assert.equal(await titleMotion(),'none');
        assert.equal(await sparkPixels(),false);
        assert.equal(await flameAnimation(),'none');
        assert.equal(await leadLetter.evaluate(letter=>getComputedStyle(letter).backgroundImage),'none');
        assert.deepEqual(await rimAnimations(),rimStill);
        assert.equal(await deck.locator('.anext-gacha-front').evaluate(node=>getComputedStyle(node).transform),'none');
        await click(motion);
        assert.notEqual(await tilt(),'none');
        await page.locator('#qualityControls [data-quality="lite"]').evaluate(button=>button.click());
        assert.equal(await tilt(),'none');
        assert.match(await deck.locator('#nextCardMotionNote').textContent(),/Авто.*Детали/);
        await page.locator('#qualityControls [data-quality="auto"]').evaluate(button=>button.click());
        assert.notEqual(await tilt(),'none');
      } else {
        assert.match(await deck.locator('#nextCardMotionNote').textContent(),/системная настройка/);
        await click(motion);
        assert.equal(await motion.getAttribute('aria-pressed'),'true');
        assert.equal(await page.evaluate(()=>document.body.classList.contains('motion-calm')),true);
        assert.equal(await titleMotion(),holographicLettering);
        const running=await leadLetter.evaluate(letter=>letter.getAnimations().map(animation=>({
          duration:animation.effect.getTiming().duration,
          iterations:animation.effect.getTiming().iterations
        })));
        assert.deepEqual(running.map(value=>value.duration),[6250,2600]);
        assert.ok(running.every(value=>value.iterations===Infinity));
        assert.deepEqual(await rimAnimations(),rimSweep);
        assert.equal(await flameAnimation(),'anext-flame');
        const before=await tilt();
        await page.waitForFunction(old=>getComputedStyle(document.querySelector('.anext-gacha-motion')).transform!==old,before);
        await click(deck.locator('[data-gacha-flip]'));
        assert.equal(await deck.locator('[data-gacha-card]').evaluate(card=>getComputedStyle(card).transitionDuration),'0.68s');
        await click(deck.locator('[data-mode="album"]'));
        assert.equal(await motion.getAttribute('aria-pressed'),'true');
        assert.equal(await titleMotion(),holographicLettering);
        assert.equal(await page.evaluate(()=>localStorage.getItem('astrava.next.card-motion')),'on');
        await page.locator('[data-seg="motion"] [data-v="off"]').evaluate(button=>button.click());
        assert.equal(await motion.isDisabled(),true);
        assert.equal(await titleMotion(),'none');
        await page.locator('[data-seg="motion"] [data-v="auto"]').evaluate(button=>button.click());
        assert.equal(await motion.isDisabled(),false);
        assert.equal(await titleMotion(),holographicLettering);
        await click(deck.locator('[data-mode="collection"]'));
        await click(motion);
        assert.equal(await motion.getAttribute('aria-pressed'),'false');
        assert.equal(await tilt(),'none');
        assert.equal(await titleMotion(),'none');
        assert.equal(await page.evaluate(()=>localStorage.getItem('astrava.next.card-motion')),'auto');
        await page.emulateMedia({reducedMotion:'no-preference'});
        await page.waitForFunction(()=>document.querySelector('.anext-gacha-dialog[open]').classList.contains('is-living'));
        assert.deepEqual(await rimAnimations(),rimSweep);
        assert.equal(await titleMotion(),holographicLettering);
        await page.emulateMedia({reducedMotion:'reduce'});
        await page.waitForFunction(()=>!document.querySelector('.anext-gacha-dialog[open]').classList.contains('is-living'));
      }
      if (process.env.NEXT_SHOTS) await deck.screenshot({path:path.join(process.env.NEXT_SHOTS,'front-'+viewport.width+'.png')});
      const finish=await rims.first().evaluate(node=>getComputedStyle(node).backgroundImage);
      await click(deck.locator('[data-set-rarity="raden"]'));
      assert.equal(await deck.locator('[data-gacha-card]').getAttribute('data-rarity'),'raden');
      const raden=await rims.evaluateAll(nodes=>nodes.map(node=>getComputedStyle(node).backgroundImage));
      assert.notEqual(raden[0],finish);
      assert.equal(raden[0],raden[1]);
      await click(deck.locator('[data-gacha-flip]'));
      assert.equal(await deck.locator('[data-gacha-flip]').getAttribute('aria-pressed'),'true');
      assert.equal(await deck.locator('.anext-gacha-front').getAttribute('aria-hidden'),'true');
      assert.equal(await deck.locator('.anext-gacha-back').getAttribute('aria-hidden'),'false');
      assert.equal(await titleMotion(),'none');
      const wordmark=deck.locator('.anext-gacha-back-made strong .anext-char').first();
      assert.equal(await wordmark.evaluate(letter=>getComputedStyle(letter).animationName),mobile?'none':holographicLettering);
      if (process.env.NEXT_SHOTS) {
        await deck.locator('[data-gacha-card]').evaluate(card=>Promise.all(card.getAnimations().map(animation=>animation.finished)));
        await deck.screenshot({path:path.join(process.env.NEXT_SHOTS,'back-'+viewport.width+'.png')});
      }
      const surface=deck.locator('[data-gacha-card]');
      const bounds=await surface.boundingBox();
      const x=bounds.x+bounds.width/2, y=bounds.y+bounds.height/2;
      if (mobile) await page.touchscreen.tap(x,y);
      else await page.mouse.click(x,y);
      assert.equal(await deck.locator('[data-gacha-flip]').getAttribute('aria-pressed'),'false');
      await click(deck.locator('[data-mode="album"]'));
      assert.match(await deck.locator('[data-gacha-status]').textContent(),/1 из 19/);
      await click(deck.locator('[data-gacha-prev]'));
      assert.match(await deck.locator('[data-gacha-status]').textContent(),/19 из 19 · Монстр/);
      assert.equal(await headline.textContent(),'Монстр');
      assert.equal(await deck.locator('[data-gacha-art] img').evaluate(async image=>{
        await image.decode();
        return image.naturalWidth / image.naturalHeight;
      }), 2);
      await click(deck.locator('[data-gacha-prev]'));
      assert.match(await deck.locator('[data-gacha-status]').textContent(),/18 из 19 · Пять невест/);
      assert.equal(await headline.textContent(),'Пять невест');
      assert.equal(await headline.locator('.anext-word').count(),2);
      assert.equal(await deck.locator('[data-gacha-art] img').evaluate(async image=>{await image.decode();return image.naturalWidth>100;}),true);
      assert.equal(await deck.locator('[data-gacha-serial]').textContent(),'018 / 019');
      if (mobile) {
        await page.emulateMedia({reducedMotion:'no-preference'});
        await page.waitForFunction(()=>document.querySelector('.anext-gacha-dialog[open]').classList.contains('is-living'));
      }
      assert.equal(await flameAnimation(),'anext-flame');
      assert.notEqual(await tilt(),'none');
      await page.waitForFunction(()=>{
        const canvas=document.querySelector('.anext-gacha-sparks');
        const [width,height]=[canvas.width,canvas.height];
        if (width!==Math.round(canvas.clientWidth*Math.min(devicePixelRatio,2))) return false;
        return canvas.getContext('2d').getImageData(0,0,width,height).data.some((v,i)=>i%4===3 && v>0);
      });
      const albumFits=await surface.evaluate(card=>{
        const stage=card.closest('.anext-gacha-stage').getBoundingClientRect();
        const rim=card.querySelector('.anext-gacha-front .anext-gacha-bezel').getBoundingClientRect();
        return rim.left>=stage.left+4 && rim.right<=stage.right-4;
      });
      assert.equal(albumFits,true,'the wide card fits inside the stage while tilted');
      if (process.env.NEXT_SHOTS) await deck.screenshot({path:path.join(process.env.NEXT_SHOTS,'cards-'+viewport.width+'.png')});
      await click(deck.locator('[data-gacha-close]'));
      await page.waitForFunction(()=>{
        const closed=document.querySelector('.anext-gacha-dialog');
        return !closed.open && !closed.querySelector('.anext-gacha-motion').style.getPropertyValue('--rx');
      });
      if (mobile) await page.emulateMedia({reducedMotion:'reduce'});
      await click(page.locator('#asOpen'));
      await click(page.locator('[data-anext-helix]'));
      const helix = page.locator('.anext-helix-dialog[open]');
      assert.match(await helix.locator('[data-helix-caption]').textContent(),/из 81/);
      await click(helix.locator('[data-filter="A"]'));
      assert.match(await helix.locator('[data-helix-caption]').textContent(),/из 29/);
      await helix.locator('input').fill('26');
      assert.match(await helix.locator('[data-helix-caption]').textContent(),/Баскетбол Куроко/);
      if (process.env.NEXT_SHOTS) await helix.screenshot({path:path.join(process.env.NEXT_SHOTS,'spiral-'+viewport.width+'.png')});
      await click(helix.locator('[data-original]'));
      await page.waitForFunction(()=>document.querySelector('#preview.show #previewTitle')?.textContent==='Баскетбол Куроко');
      await click(page.locator('#previewNextCard'));
      assert.match(await deck.locator('[data-gacha-status]').textContent(),/Баскетбол Куроко/);
      assert.equal(await flameAnimation(),'none','the flame belongs to tier S');
      await click(deck.locator('[data-gacha-close]'));

      await click(page.locator('#asOpen'));
      await click(page.locator('[data-anext-cmd]'));
      const palette = page.locator('.anext-cmd-dialog[open]');
      await palette.locator('[data-cmd-input]').fill('AniList');
      await page.keyboard.press('Enter');
      const catalog = page.locator('.anext-import-dialog[open]');
      await catalog.locator('input[name=title]').fill('catalog film');
      await click(catalog.getByRole('button',{name:'Найти',exact:true}));
      await catalog.getByText('Catalog Film',{exact:true}).waitFor();
      const first = catalog.locator('.anext-import-card').first();
      assert.equal(await first.locator('h3').textContent(),fixtures[0].title.english);
      assert.equal(await first.locator('img').count(),0);
      await click(first.locator('button'));
      await page.locator('#overlay.show #fName').waitFor();
      assert.equal(await page.locator('#fName').inputValue(),fixtures[0].title.english);
      assert.equal(await page.locator('#fWatchedList .wdate').inputValue(),'');
      await click(page.locator('#mSave'));
      await page.waitForFunction(()=>state.tiers.find(t=>t.id==='A').items.length===30);
      assert.deepEqual(await page.evaluate(()=>state.tiers.find(t=>t.id==='A').items.at(-1).watched),[]);
      await click(page.locator('#asOpen'));
      await click(page.locator('[data-anext-import]'));
      await catalog.locator('input[name=watchDate]').fill('2026-11-30');
      await click(catalog.getByRole('button',{name:'Открыть черновик: Catalog Film',exact:true}));
      await page.waitForFunction(()=>document.querySelector('#overlay.show #fName')?.value==='Catalog Film');
      assert.equal(await page.locator('#fWatchedList .wdate').inputValue(),'30.11.2026');
      await click(page.locator('#mSave'));
      await page.waitForFunction(()=>state.tiers.find(t=>t.id==='A').items.length===31);
      assert.equal(await page.evaluate(()=>state.tiers.find(t=>t.id==='A').items.at(-1).watched[0].duration.minutes),95);
      await click(page.locator('#asOpen'));
      await click(page.locator('[data-anext-import]'));
      await catalog.locator('input[name=title]').fill('fallback');
      await click(catalog.getByRole('button',{name:'Найти',exact:true}));
      await catalog.getByText('Shikimori · результатов: 1',{exact:true}).waitFor();
      await click(catalog.getByRole('button',{name:'Открыть черновик: Фрирен',exact:true}));
      await page.waitForFunction(()=>document.querySelector('#overlay.show #fName')?.value==='Фрирен');
      await click(page.locator('#mSave'));
      await page.waitForFunction(()=>state.tiers.find(t=>t.id==='A').items.length===32);
      assert.equal(await page.evaluate(()=>state.tiers.find(t=>t.id==='A').items.at(-1).watched[0].duration.episodes),28);
      assert.equal(await page.evaluate(()=>state.tiers.find(t=>t.id==='A').items.at(-1).watched[0].duration.sourceTitle),'Shikimori');
      assert.deepEqual(errors,[]);
      assert.deepEqual(await page.evaluate(()=>violations),[]);
      console.log(`PASS ${viewport.width}px · Studio, card and album, Canvas spiral, AniList draft, no browser errors`);
      await ctx.close();
    }
    const ctx = await browser.newContext({reducedMotion:'reduce'}), page = await ctx.newPage();
    await page.goto(base+'?pwa=online',{waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>navigator.serviceWorker.controller);
    await page.waitForFunction(()=>document.querySelectorAll('#board .card').length===81);
    await page.evaluate(()=>caches.open('unrelated-site-test'));
    await ctx.setOffline(true);
    await page.goto(base+'?pwa=offline',{waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>window.AstravaNext && document.querySelectorAll('#board .card').length===81);
    const ok = await page.evaluate(async()=>{
      const r = await fetch('data.json?t='+Date.now());
      const cached = await r.json();
      return (await caches.keys()).includes('unrelated-site-test') && cached.state.tiers.flatMap(t=>t.items).length===81;
    });
    assert.ok(ok,'Offline collection works with cache-busting query params');
    console.log('PASS service worker · fresh query-string navigation and published collection offline');
    await ctx.close();
  } finally {
    await browser.close();
    server?.close();
  }
})().catch(error=>{console.error(error);process.exitCode=1;});
