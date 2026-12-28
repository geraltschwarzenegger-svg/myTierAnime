/* Release journey through calendar, album and device sizes, with external hosts blocked. */
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{chromium}=require('playwright');
const root=path.resolve(__dirname,'../..'),out='/workspace/artifacts/myTierAnime/v5',base='https://geraltschwarzenegger-svg.github.io/myTierAnime/';
const live=process.argv.includes('--live'),shots=process.argv.includes('--screenshots');
const snapshot=JSON.parse(fs.readFileSync(path.join(root,'data.json'))),count=snapshot.state.tiers.flatMap(t=>t.items).length;
const mime={'.html':'text/html','.json':'application/json','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.css':'text/css','.js':'text/javascript','.woff2':'font/woff2'};
(async()=>{fs.mkdirSync(out,{recursive:true});const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});try{
 const c=await b.newContext({viewport:{width:1440,height:1080},locale:'ru-RU',timezoneId:'Europe/Moscow',reducedMotion:'reduce'}),p=await c.newPage(),errors=[];
 await c.addInitScript(()=>{window.cspProblems=[];document.addEventListener('securitypolicyviolation',e=>window.cspProblems.push(e.effectiveDirective));});
 await c.route('https://**/*',async r=>{const url=r.request().url();if(!url.startsWith(base))return r.abort();if(live){const a=await fetch(url,{signal:AbortSignal.timeout(25000)}),h=Object.fromEntries(a.headers);delete h['content-length'];delete h['content-encoding'];return r.fulfill({status:a.status,headers:h,body:Buffer.from(await a.arrayBuffer())});}const name=decodeURIComponent(new URL(url).pathname.slice(new URL(base).pathname.length))||'index.html';assert.ok(!name.split('/').includes('..'));const file=path.join(root,name);if(!fs.existsSync(file))return r.fulfill({status:404,body:''});return r.fulfill({contentType:mime[path.extname(file)]||'application/octet-stream',body:fs.readFileSync(file)});});
 p.on('pageerror',e=>errors.push(e.message));await p.clock.setFixedTime(new Date('2026-10-25T16:00:00+03:00'));await p.goto(base,{waitUntil:'domcontentloaded'});await p.waitForFunction(n=>window.AstralStudio&&document.querySelectorAll('.card').length===n,count);
 for(const target of ['.site-logo','.site-nav nav a[href="#top"]']){await p.evaluate(()=>AstralStudio.set({focus:true}));assert.equal(await p.locator('.masthead').isVisible(),false);await p.locator(target).click();assert.ok(await p.locator('.masthead').isVisible());assert.equal(await p.evaluate(()=>AstralStudio.settings().focus),false);}
 await p.locator('#heroAlbumImage').evaluate(n=>n.decode());assert.deepEqual(await p.locator('#heroAlbumImage').evaluate(n=>[n.naturalWidth,n.naturalHeight]),[1774,887]);
 const original=await p.evaluate(()=>JSON.stringify(state));await p.evaluate(()=>document.fonts.ready);
 await p.locator('#historyBtn').click();await p.locator('#calendarLatest').click();assert.ok((await p.locator('#calendarMonth').textContent()).includes('декабрь 2026'));
 for(const [date,progress] of [['2026-12-01',['1 сезон · 12/12','2 сезон · 3/12']],['2026-12-02',['2 сезон · 12/12']]]){
  const cell=p.locator(`[data-day="${date}"]`);
  assert.equal(await cell.locator('.calendar-rewatch').textContent(),'П');
  await cell.click();
  const records=await p.locator('.history-entry.is-rewatch[data-uid="44"]').allTextContents();
  assert.equal(records.length,progress.length);
  assert.ok(progress.every(label=>records.some(record=>record.includes(label))));
 }
 await p.locator('#calendarPrev').click();
 assert.ok((await p.locator('#calendarMonth').textContent()).includes('ноябрь 2026'));
 const novemberRewatch=p.locator('[data-day="2026-11-30"]');
 assert.equal(await novemberRewatch.locator('.calendar-rewatch').textContent(),'П');
 await novemberRewatch.click();
 assert.match(await p.locator('.history-entry.is-rewatch[data-uid="44"]').textContent(),/1 сезон · 7\/12/);
 for(const [day,season] of [['17','1'],['19','2']]){
  await p.locator(`[data-day="2026-11-${day}"]`).click();
  const entries=await p.locator('.history-entry').allTextContents();
  assert.ok(entries.some(entry=>entry.includes('Ниер: Автомата')&&entry.includes(`${season} сезон`)));
 }
 for(const [day,label] of [['12','Ария в беззвёздной ночи'],['13','Скерцо глубокой ночи'],['17','1 сезон']]){
  await p.locator(`[data-day="2026-11-${day}"]`).click();
  const entries=await p.locator('.history-entry').allTextContents();
  assert.ok(entries.some(entry=>entry.includes('Мастера Меча Онлайн')&&entry.includes(label)));
 }
 for(const [day,label] of [['23','1 сезон'],['24','2 сезон'],['25','Пять невест. Фильм']]){
  await p.locator(`[data-day="2026-11-${day}"]`).click();
  const entry=p.locator('.history-entry[data-uid="78"]');
  assert.ok(await entry.isVisible());
  assert.ok((await entry.textContent()).includes(label));
 }
 for(const [day,progress,duration] of [['26','13/25','5 ч 12 мин'],['27','25/25','4 ч 48 мин'],['29','2 сезон · 25/25','10 ч']]){
  const cell=p.locator(`[data-day="2026-11-${day}"]`);
  assert.ok(await cell.evaluate(n=>n.classList.contains('has-watches')));
  await cell.click();
  const entry=p.locator('.history-entry[data-uid="79"]');
  assert.ok(await entry.isVisible());
  const text=await entry.textContent();
  assert.ok(text.includes('Баскетбол Куроко')&&text.includes(progress)&&text.includes(duration),text);
 }
 await p.locator('#calendarPrev').click();
 const day=p.locator('[data-day="2026-10-24"]');assert.ok(await day.evaluate(n=>n.classList.contains('has-watches')));await day.click();assert.equal(await p.locator('.history-entry').count(),1);assert.ok((await p.locator('.history-entry').textContent()).includes('Хоть я'));
 await p.locator('#calendarShowDay').click();assert.equal(await p.locator('.card.day-mark').count(),1);assert.equal(await p.locator('.card.day-mark').getAttribute('data-uid'),'70');await p.locator('#dayCollectionClear').click();
 await p.locator('#historyBtn').click();await p.locator('#calendarToday').click();assert.ok(await p.locator('[data-day="2026-10-25"]').evaluate(n=>n.classList.contains('today')&&n.classList.contains('selected')));await p.locator('#calendarClear').click();await p.locator('#historyDatedTab').click();assert.equal(await p.locator('.history-entry').count(),121);
 await p.locator('#historySearch').fill('Violet');assert.equal(await p.locator('.history-entry').count(),1);await p.locator('#historySearch').fill('');await p.locator('#historyCalendarTab').click();
 for(const skin of ['midnight','pearl']){await p.evaluate(skin=>AstralStudio.set({skin}),skin);for(const width of [320,390,768,1440]){await p.setViewportSize({width,height:900});await p.waitForFunction(()=>getComputedStyle(document.getElementById('capture')).marginLeft===(innerWidth>=1100?'214px':'0px'));await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));assert.ok(await p.locator('#historyCalendar').isVisible());const bounds=await p.locator('#historyCalendar').boundingBox();assert.ok(bounds.x>=0&&bounds.x+bounds.width<=width+1);if(shots&&width===1440)await p.screenshot({path:out+(skin==='midnight'?'/calendar.png':'/calendar-pearl.png')});}}
 assert.equal(await p.locator('#calendarMonth').evaluate(n=>getComputedStyle(n).color),'rgb(25, 45, 54)','light calendar month remains readable');assert.equal(await p.locator('.history-entry b').first().evaluate(n=>getComputedStyle(n).color),'rgb(25, 45, 54)','light calendar titles remain readable');
 await p.locator('#historyClose').click();await p.evaluate(()=>AstralStudio.reset());
 const titles=await p.locator('.album-title').allTextContents();assert.equal(titles.length,19);assert.equal(titles[18],'Монстр');assert.match(titles[15],/киберпанк|cyberpunk/i);assert.equal(titles[16],'Мастера Меча Онлайн');assert.equal(titles[17],'Пять невест');assert.equal(await p.locator('.foot-portrait-names').count(),0);
 for(let i=0;i<titles.length;i++){await p.locator('.album-open').nth(i).click();assert.equal(await p.locator('#albumViewerTitle').textContent(),titles[i]);await p.locator('#albumViewerPhoto img').evaluate(n=>n.decode());assert.ok(await p.locator('#albumViewerPhoto img').evaluate(n=>n.complete&&n.naturalWidth>0));await p.keyboard.press('Escape');assert.equal(await p.locator('#albumViewer').evaluate(n=>n.open),false);assert.equal(await p.locator('.album-open').nth(i).evaluate(n=>n===document.activeElement),true);}
 const replacements=JSON.parse(fs.readFileSync(path.join(root,'assets/album/replacements.json'))).items;
 for(const size of [{width:1440,height:1080},{width:390,height:844},{width:320,height:568},{width:844,height:390}]){
  await p.setViewportSize(size);
  const board = await p.locator("#board").boundingBox();
  const album = await p.locator(".s-album").boundingBox();
  assert.ok(Math.abs(board.x - album.x) < 1 && Math.abs(board.width - album.width) < 1, JSON.stringify({size, board, album}));
  assert.ok(await p.locator('.album-frame').evaluateAll(frames => frames.every(frame => {
    const rect = frame.getBoundingClientRect();
    const caption = frame.querySelector('figcaption').getBoundingClientRect();
    const photo = frame.querySelector('.album-photo');
    const box = photo.getBoundingClientRect();
    const image = photo.querySelector('img');
    const ratio = photo.classList.contains('album-photo-direct')
      ? Number(image.getAttribute('width')) / Number(image.getAttribute('height')) : 2;
    return rect.bottom - caption.bottom < 12 && Math.abs(box.width / ratio - box.height) < 1;
  })), 'no stretched frames or unused space under photos at ' + size.width);
  for(const entry of replacements){
   await p.locator('.album-open').nth(entry.index).click();
   const image=p.locator('#albumViewerPhoto img');await image.evaluate(n=>n.decode());
   assert.ok((await image.getAttribute('src')).endsWith(entry.file));
   assert.deepEqual(await image.evaluate(n=>[n.naturalWidth,n.naturalHeight]),[entry.width,entry.height]);
   assert.equal(await image.evaluate(n=>getComputedStyle(n).objectFit),'contain');
   assert.equal(await p.locator('#albumViewerPhoto').evaluate(n=>n.classList.contains('album-photo-direct')),true);
   assert.ok(await p.locator('#albumViewer').evaluate(n=>{const r=n.getBoundingClientRect();return r.left>=-1&&r.right<=innerWidth+1&&r.top>=-1&&r.bottom<=innerHeight+1;}),'whole album photo fits '+size.width);
   if(shots&&size.width===1440)await p.locator('#albumViewer').screenshot({path:out+'/album-replacement-'+entry.index+'.png'});
   await p.keyboard.press('Escape');
  }
 }
 await p.setViewportSize({width:1440,height:1080});
 await p.locator('.album-open').first().click();await p.keyboard.press('ArrowLeft');assert.equal(await p.locator('#albumViewerTitle').textContent(),titles.at(-1));await p.keyboard.press('ArrowRight');assert.equal(await p.locator('#albumViewerTitle').textContent(),titles[0]);await p.locator('#albumNext').click();assert.equal(await p.locator('#albumPosition').textContent(),`2 / ${titles.length}`);await p.locator('#albumClose').click();
 if(shots)await p.locator('.s-album').screenshot({path:out+'/album.png'});
 for(const skin of ['midnight','velvet','jade','pearl'])for(const size of [{width:320,height:568},{width:390,height:844},{width:768,height:900},{width:1440,height:1080},{width:844,height:390}]){await p.evaluate(skin=>AstralStudio.set({skin}),skin);await p.setViewportSize(size);await p.waitForFunction(()=>getComputedStyle(document.getElementById('capture')).marginLeft===(innerWidth>=1100?'214px':'0px'));await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));await p.evaluate(()=>scrollTo(0,0));await p.waitForFunction(()=>document.documentElement.scrollWidth<=innerWidth+1,null,{timeout:4000});assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),skin+' '+size.width);await p.locator('#asOpen').click();await p.keyboard.press('Escape');assert.equal(await p.locator('#asOpen').evaluate(n=>n===document.activeElement),true);}
 await p.setViewportSize({width:390,height:844});await p.evaluate(()=>AstralStudio.reset());if(shots)await p.screenshot({path:out+'/home-mobile.png'});
 if(shots){
  await p.setViewportSize({width:1440,height:1080});await p.waitForFunction(()=>getComputedStyle(document.getElementById('capture')).marginLeft==='214px');await p.evaluate(()=>scrollTo(0,0));await p.screenshot({path:out+'/home-final.png'});
  await p.locator('#asFind').click();assert.equal(await p.locator('#searchInput').evaluate(n=>n===document.activeElement),true);await p.keyboard.press('Escape');
  await p.locator('#asHelixNav').click();await p.waitForFunction(()=>document.getElementById('memoryHelix').open);await p.locator('#memoryHelix').screenshot({path:out+'/helix.png'});await p.locator('#memoryHelixClose').click();
  await p.locator('#asOpen').click();await p.locator('.as-preview-row').screenshot({path:out+'/emblems.png'});await p.keyboard.press('Escape');
 }
 assert.equal(await p.evaluate(()=>JSON.stringify(state)),original);assert.deepEqual(errors,[]);assert.deepEqual(await p.evaluate(()=>window.cspProblems),[]);
 console.log((live?'Published':'Local')+' journey PASS: 121 calendar records, day markers, today/search, 19 album photos, keyboard/focus, four skins × five viewport sizes, unchanged collection, no JS/CSP errors.');
 }finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1});
