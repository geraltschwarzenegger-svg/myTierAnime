/* node tools/test/collection.browser.cjs [URL] — checks the actual runtime and deployed files. */
const assert = require('node:assert/strict');
const path = require('node:path');
const {chromium} = require('playwright');
const url = process.argv[2] || 'http://127.0.0.1:8080/';
const sizes = [[1920,1080],[1366,768],[390,844]];
const progress = [[10,7],[12,13],[14,19],[15,24],[16,25],[17,31],[18,37],[19,39],[20,42],[21,52],[22,62],[23,70],[24,74]];
(async()=>{
 const browser=await chromium.launch({
   executablePath:process.env.CHROMIUM_EXECUTABLE || '/usr/bin/chromium',
   proxy:url.startsWith('https:') && process.env.HTTPS_PROXY ? {server:process.env.HTTPS_PROXY} : undefined
 });
 try {
  for(const [width,height] of sizes){
   const mobile=width<600;
   const page=await browser.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile,reducedMotion:'reduce',locale:'ru-RU'});
   page.setDefaultTimeout(60000);
   const errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   const shot=async label=>{
     if(process.env.SHOTS) await page.screenshot({path:path.join(process.env.SHOTS,width+'-'+label+'.png'),animations:'disabled'});
   };
   const select=selector=>page.locator(selector);
   const click=selector=>mobile?select(selector).tap():select(selector).click();
   await page.goto(url,{waitUntil:'domcontentloaded'});
   await page.waitForFunction(()=>window.AstravaNext && document.querySelectorAll('#board .card').length===81);
   assert.equal(await select('.release-version b').textContent(),'V5.4.0');
   assert.equal(await select('#watchTimeTotal').textContent(),'≈ 848 часов 5 минут');
   assert.equal(await page.evaluate(()=>historyEntries().dated.length),121);
   assert.match(await select('.recent-card').first().getAttribute('aria-label'), /Свадьба светлячков.*28\.12\.2026/);
   await click('#historyBtn');
   assert.equal(await select('#fxGear').isVisible(),false);
   await click('#calendarLatest');
   for (const [day, marks] of [['03',[[83,6]]],['04',[[82,2],[83,9]]],['07',[[82,6]]],['08',[[82,11]]],['09',[[82,12]]],['28',[[83,12]]]]) {
     await click('[data-day="2026-12-'+day+'"]');
     for(const [uid,end] of marks){
       const row=select('.history-entry[data-uid="'+uid+'"]');
       assert.equal(await row.count(),1);
       assert.ok((await row.textContent()).includes(end+'/12'));
     }
   }
   await shot('firefly');
   let last=0;
   for(const [day,end] of progress){
     await click('[data-day="2026-12-'+day+'"]');
     const row=select('.history-entry[data-uid="80"]');
     assert.equal(await row.count(),1);
     assert.ok((await row.textContent()).includes(end+'/74'));
     assert.equal(await page.evaluate(day=>watchMinutes(findItem(80).item.watched.find(w=>w.date===day+'.12.2026')),day),24*(end-last));
     last=end;
   }
   await shot('december');
   for(let i=0;i<6;i++)await click('#calendarPrev');
   await click('[data-day="2026-06-15"]');
   assert.match(await select('.history-entry[data-uid="81"]').textContent(),/52 серии.*приблизительная/);
   await shot('june');
   await click('#historyClose');
   console.log(width,'calendar and totals passed');
   for(const uid of [80,81,82,83]){
     const card='.card[data-uid="'+uid+'"]';
     await select(card).scrollIntoViewIfNeeded();
     const check=async selector=>{
       const img=select(selector).first();
       await page.waitForFunction(s=>document.querySelector(s)?.naturalWidth>0,selector);
       await img.evaluate(i=>i.decode());
       assert.deepEqual(await img.evaluate(i=>[i.naturalWidth,i.naturalHeight]),uid===82?[404,600]:uid===83?[425,600]:[1000,1500]);
       assert.ok((await img.getAttribute('src')).endsWith('/'+uid+'.webp'));
     };
     await check(card+' img');
     await click(card);
     await select('#preview.show').waitFor();
     await check('#preview .preview-imgwrap img');
     assert.equal(await select('#preview .preview-imgwrap img').evaluate(i=>getComputedStyle(i).objectFit),'contain');
     await shot('preview-'+uid);
     await click('#previewNextCard');
     await select('.anext-gacha-dialog[open]').waitFor();
     await check('[data-gacha-art] img');
     await shot('card-'+uid);
     await click('[data-gacha-close]');
   }
   console.log(width,'posters, previews and collectible cards passed');
   const album=select('.s-album');
   const board=await select('#board').boundingBox();
   const rect=await album.boundingBox();
   assert.ok(Math.abs(rect.width-board.width)<1 && Math.abs(rect.x-board.x)<1);
   assert.equal(await select('.album-open').count(),19);
   await select('#sAlbumTitle').evaluate(n=>n.scrollIntoView({block:'start',behavior:'instant'}));
   await page.waitForFunction(()=>[...document.querySelectorAll('.album-open img')].slice(0,4).every(i=>i.naturalWidth));
   await shot('album');
   await click('[data-album-index="18"]');
   await select('#albumViewer[open]').waitFor();
   assert.equal(await select('#albumViewer img').evaluate(async i=>{await i.decode();return i.naturalWidth}),1920);
   await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
   await shot('monster');
   await page.keyboard.press('Escape');
   await click('[data-album-3d]');
   await click('[data-gacha-prev]');
   await page.waitForFunction(()=>document.querySelector('[data-gacha-status]').textContent.includes('19 из 19 · Монстр'));
   await page.waitForFunction(()=>document.querySelector("[data-gacha-art] img")?.naturalWidth===1920);
   await shot('landscape');
   assert.deepEqual(errors,[]);
   console.log(width,'album and landscape card passed');
   await page.close();
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
