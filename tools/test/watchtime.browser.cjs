/* Local and published duration editor / persistence checks. */
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'../..'),base='https://geraltschwarzenegger-svg.github.io/myTierAnime/';
const live=process.argv.includes('--live'),shots=process.argv.includes('--screenshots');
const snapshot=JSON.parse(fs.readFileSync(path.join(root,'data.json')));
const mime={'.html':'text/html; charset=utf-8','.json':'application/json','.js':'text/javascript','.css':'text/css','.woff2':'font/woff2','.webp':'image/webp','.jpg':'image/jpeg'};
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||'/usr/bin/chromium',args:['--no-sandbox']});
 try{
  const context=await browser.newContext({viewport:{width:1440,height:1080},locale:'ru-RU',reducedMotion:'reduce',acceptDownloads:true});
  const cacheFile='/workspace/artifacts/myTierAnime/cover-cache/manifest.json';
  const cache=fs.existsSync(cacheFile)?JSON.parse(fs.readFileSync(cacheFile)):{};
  await context.route('https://**/*',async route=>{
   const url=route.request().url();
   if(cache[url])return route.fulfill({contentType:'image/jpeg',body:fs.readFileSync(cache[url])});
   if(!url.startsWith(base))return route.abort();
   if(!live){
    const filename=decodeURIComponent(new URL(url).pathname.slice(new URL(base).pathname.length))||'index.html';
    assert.ok(!filename.split('/').includes('..'));const file=path.join(root,filename);
    if(!fs.existsSync(file))return route.fulfill({status:404,body:''});
    return route.fulfill({contentType:mime[path.extname(filename)]||'application/octet-stream',body:fs.readFileSync(file)});
   }
   const response=await fetch(url,{signal:AbortSignal.timeout(25000)});const headers=Object.fromEntries(response.headers);delete headers['content-length'];delete headers['content-encoding'];
   return route.fulfill({status:response.status,headers,body:Buffer.from(await response.arrayBuffer())});
  });
  const p=await context.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
  p.setDefaultNavigationTimeout(90000);
  await p.addInitScript(()=>{window.cspProblems=[];document.addEventListener('securitypolicyviolation',e=>window.cspProblems.push(e.effectiveDirective));});
  await p.goto(base+'?v=5.4.0',{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>document.querySelectorAll('.card').length===79);
  assert.equal(await p.locator('#watchTimeTotal').textContent(),'≈ 838 часов 53 минуты');
  assert.equal(await p.evaluate(()=>collectionWatchTime(state).minutes),50333);
  assert.equal(await p.evaluate(()=>WATCHTIME_CATALOG.length),79);
  assert.deepEqual(await p.evaluate(()=>state.tiers.flatMap(t=>t.items).filter(i=>i.uid>=72&&i.uid<80).map(i=>[i.uid,i.watched.map(w=>w.date)])),[[72,['05.11.2026','06.11.2026']],[77,['12.11.2026','13.11.2026','17.11.2026']],[78,['23.11.2026','24.11.2026','25.11.2026']],[73,['07.11.2026','08.11.2026']],[76,['17.11.2026','19.11.2026']],[79,['26.11.2026','27.11.2026','29.11.2026']],[74,['10.11.2026']],[75,['12.11.2026']]]);
  assert.equal(await p.evaluate(()=>state.nextUid),82);
  await p.locator('.watchtime-summary').scrollIntoViewIfNeeded();
  if(shots)await p.screenshot({path:path.join(root,'docs/images/watchtime-overview.png'),animations:'disabled'});
  await p.locator('#watchTimeOpen').click();
  assert.equal(await p.locator('#watchTimeDialog .time-detail-row').count(),79);
  await p.locator('[data-time-uid="77"]').click();
  assert.equal(await p.locator('#preview').getAttribute('data-tier'),'S');
  assert.deepEqual(await p.locator('#preview .wrow-p time').allTextContents(),[
   '12.11.2026 г.','13.11.2026 г.','17.11.2026 г.',
  ]);
  const saoCover=p.locator('#preview .preview-imgwrap img');
  assert.equal(await saoCover.getAttribute('src'),'assets/covers/library/77.webp');
  await p.locator('#preview.wide-cover').waitFor();
  assert.deepEqual(await saoCover.evaluate(image=>[
   image.naturalWidth,image.naturalHeight,getComputedStyle(image).objectFit,
  ]),[1672,941,'contain']);
  await p.locator('#previewClose').click();await p.locator('#watchTimeOpen').click();
  await p.locator('[data-time-uid="76"]').click();
  const nierRows=await p.locator('#preview .wrow-p').allTextContents();
  assert.equal(nierRows.length,2);
  assert.match(nierRows[0],/1 сезон.*17\.11\.2026/);
  assert.match(nierRows[1],/2 сезон.*19\.11\.2026/);
  const nierCover=p.locator('#preview .preview-imgwrap img');
  assert.equal(await nierCover.getAttribute('src'),'assets/covers/library/76.webp');
  assert.deepEqual(await nierCover.evaluate(async image=>{
   await image.decode();
   return [image.naturalWidth,image.naturalHeight];
  }),[1086,1448]);
  assert.equal(await nierCover.evaluate(image=>getComputedStyle(image).objectFit),'cover');
  await p.locator('#previewClose').click();await p.locator('#watchTimeOpen').click();
  await p.locator('[data-time-uid="72"]').click();
  assert.equal(await p.locator('#preview .wrow-p').count(),2,'Cyberpunk seasons occupy two watch rows in one card');
  const cyberpunkRows=await p.locator('#preview .wlist').innerText();
  assert.ok(cyberpunkRows.includes('05.11.2026')&&cyberpunkRows.includes('06.11.2026'));
  await p.locator('#previewClose').click();await p.locator('#watchTimeOpen').click();
  await p.locator('[data-time-uid="69"]').click();
  assert.ok((await p.locator('#preview .wlist').innerText()).includes('5 часов'));
  assert.equal(await p.locator('#preview .watch-source').getAttribute('href'),'https://myanimelist.net/anime/46471');
  for(const width of [320,390,768,1440]){
   await p.setViewportSize({width,height:900});
   await p.waitForFunction(()=>{const r=document.getElementById('preview').getBoundingClientRect();return r.left>=-1&&r.right<=innerWidth+1&&r.top>=-1&&r.bottom<=innerHeight+1;},null,{timeout:3000});
   assert.ok(await p.locator('#preview').evaluate(el=>{const r=el.getBoundingClientRect();return r.left>=-1&&r.right<=innerWidth+1&&r.top>=-1&&r.bottom<=innerHeight+1;}),'preview fits '+width);
  }
  await p.locator('#previewClose').click();
  await p.locator('#watchTimeOpen').click();await p.locator('#watchTimeOwn').click();
  await p.waitForFunction(()=>!document.body.classList.contains('read-only'));
  assert.equal(await p.locator('#stTotal').textContent(),'79');
  await p.locator('#watchTimeOpen').click();await p.locator('[data-time-uid="69"]').click();
  const row=p.locator('#fWatchedList .wrow').first(),editor=row.locator('.wtime-editor');
  assert.equal(await row.locator('.wdate').inputValue(),'20.10.2026');
  assert.ok((await editor.locator('.wtime-result').textContent()).includes('5 часов'));
  await editor.locator('.wtime-mode').selectOption('total');
  await editor.locator('.wtime-hours').fill('4');await editor.locator('.wtime-minutes').fill('23');
  assert.equal(await editor.locator('.wtime-result').textContent(),'4 часа 23 минуты');
  if(shots)await p.locator('#overlay .modal').screenshot({path:path.join(root,'docs/images/watchtime-editor.png'),animations:'disabled'});
  await p.locator('#mSave').click();await p.waitForFunction(()=>!document.getElementById('overlay').classList.contains('show'));
  assert.equal(await p.evaluate(()=>watchMinutes(findItem(69).item.watched[0])),263);
  assert.equal(await p.evaluate(()=>collectionWatchTime(state).minutes),50296);
  await p.evaluate(()=>flushMirrors());
  const stored=await p.evaluate(()=>JSON.parse(localStorage.getItem('anime-tierlist-v2')));
  assert.equal(stored.state.tiers.flatMap(t=>t.items).find(i=>i.uid===69).watched[0].duration.minutes,263);
  assert.equal(await p.evaluate(async()=>{const data=await idb.get('state');return JSON.parse(data).state.tiers.flatMap(t=>t.items).find(i=>i.uid===69).watched[0].duration.minutes;}),263);
  await p.reload({waitUntil:'domcontentloaded'});await p.waitForFunction(()=>document.querySelectorAll('.card').length===79);
  assert.equal(await p.evaluate(()=>watchMinutes(findItem(69).item.watched[0])),263,'manual value survives normalization and reload');
  const pending=p.waitForEvent('download');await p.evaluate(()=>exportJson());const download=await pending;
  const exported=JSON.parse(fs.readFileSync(await download.path(),'utf8'));
  assert.equal(exported.state.tiers.flatMap(t=>t.items).find(i=>i.uid===69).watched[0].duration.minutes,263);
  exported.state.tiers.flatMap(t=>t.items).find(i=>i.uid===69).watched[0].duration.minutes=264;
  await p.locator('#importFile').setInputFiles({name:'time-only.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(exported))});
  await p.waitForFunction(()=>document.getElementById('impOverlay').classList.contains('show'));
  await p.locator('#impMerge').click();
  assert.equal(await p.evaluate(()=>watchMinutes(findItem(69).item.watched[0])),264,'merge notices a time-only update');
  await p.locator('#watchTimeOpen').click();await p.locator('[data-time-uid="69"]').click();
  await editor.locator('.wtime-hours').fill('0');await editor.locator('.wtime-minutes').fill('0');await p.locator('#mSave').click();
  assert.equal(await p.evaluate(()=>watchMinutes(findItem(69).item.watched[0])),0,'explicit zero is not missing');
  await p.locator('#watchTimeOpen').click();await p.locator('[data-time-uid="69"]').click();
  await editor.locator('.wtime-preset').selectOption('0');
  await editor.locator('.wtime-episodes').fill('-1');await p.locator('#mSave').click();
  assert.ok(await p.locator('#overlay').evaluate(el=>el.classList.contains('show')));
  assert.equal(await p.evaluate(()=>watchMinutes(findItem(69).item.watched[0])),0,'invalid input never overwrites data');
  await editor.locator('.wtime-preset').selectOption('0');await p.locator('#mSave').click();
  assert.equal(await p.evaluate(()=>collectionWatchTime(state).minutes),50333);
  await p.locator('#watchTimeOpen').click();await p.locator('[data-time-uid="69"]').click();
  const overall=p.locator('#fTotalTime .wtime-editor');
  await overall.locator('.wtime-mode').selectOption('total');await overall.locator('.wtime-hours').fill('4');await overall.locator('.wtime-minutes').fill('23');
  await p.locator('#mSave').click();assert.equal(await p.evaluate(()=>collectionWatchTime(state).minutes),50296,'anime override does not add the season again');
  await p.locator('#watchTimeOpen').click();await p.locator('[data-time-uid="69"]').click();
  await overall.locator('.wtime-mode').selectOption('unknown');await p.locator('#mSave').click();
  assert.equal(await p.evaluate(()=>collectionWatchTime(state).minutes),50333);
  await p.setViewportSize({width:390,height:844});await p.locator('#watchTimeOpen').click();await p.locator('[data-time-uid="69"]').click();
  assert.ok(await p.locator('#overlay .modal').evaluate(el=>el.scrollWidth<=el.clientWidth+1),'editor has no mobile horizontal overflow');
  await p.locator('#mCancel').click();
  assert.deepEqual(errors,[]);assert.deepEqual(await p.evaluate(()=>window.cspProblems),[]);
  assert.deepEqual(snapshot.state.tiers.flatMap(t=>t.items).map(i=>[i.uid,i.name,i.cover,i.fav,i.reaction,i.sticker,i.watched.map(w=>[w.label,w.date])]),await p.evaluate(()=>state.tiers.flatMap(t=>t.items).map(i=>[i.uid,i.name,i.cover,i.fav,i.reaction,i.sticker,i.watched.map(w=>[w.label,w.date])])));
  await p.locator('#watchTimeOpen').click();await p.locator('[data-time-uid="69"]').click();
  await editor.locator('.wtime-mode').selectOption('total');await editor.locator('.wtime-hours').fill('4');await editor.locator('.wtime-minutes').fill('23');await p.locator('#mSave').click();
  await p.locator('#watchTimeOpen').click();await p.locator('#watchTimePublished').click();
  await p.waitForFunction(()=>document.body.classList.contains('read-only')&&document.querySelectorAll('.card').length===79);
  assert.equal(await p.evaluate(()=>watchMinutes(findItem(69).item.watched[0])),300,'author collection is restored independently of newer local edits');
  assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('anime-tierlist-v2')).state.tiers.flatMap(t=>t.items).find(i=>i.uid===69).watched[0].duration.minutes),263,'author view does not overwrite the local list');
  await p.locator('#watchTimeOpen').click();await p.locator('#watchTimeOwn').click();
  await p.waitForFunction(()=>!document.body.classList.contains('read-only'));
  assert.equal(await p.evaluate(()=>watchMinutes(findItem(69).item.watched[0])),263,'opening an existing personal list preserves its time');
  await p.evaluate(async()=>{
   const dressUp=findItem(44).item;
   dressUp.watched=dressUp.watched.filter(record=>!record.rewatch);
   const kuroko=findItem(79).item;
   kuroko.watched=kuroko.watched.filter(record=>record.date!=='29.11.2026');
   save();
   await flushMirrors();
  });
  const personalBefore=await p.evaluate(()=>localStorage.getItem('anime-tierlist-v2'));
  await p.locator('#historyBtn').click();
  assert.match(await p.locator('#historySummary').textContent(),/Своя копия/);
  const popup=p.waitForEvent('popup');
  await p.locator('#historyAuthor').click();
  const author=await popup;
  author.on('pageerror',error=>errors.push(error.message));
  await author.locator('#historyOverlay.show').waitFor();
  assert.equal(await author.locator('#historyDatedTab').getAttribute('aria-pressed'),'true');
  assert.match(await author.locator('#historySummary').textContent(),/Коллекция автора.*114/);
  assert.equal(await author.locator('#historyList .history-entry.is-rewatch[data-uid="44"]').count(),4);
  assert.equal(await author.locator('#historyList .history-entry[data-uid="44"] [datetime="2026-12-01"]').count(),2);
  assert.equal(await author.locator('#historyList .history-entry[data-uid="79"] [datetime="2026-11-29"]').count(),1);
  assert.equal(await author.evaluate(()=>localStorage.getItem('anime-tierlist-v2')),personalBefore);
  assert.equal(await author.evaluate(()=>localStorage.getItem('anime-tierlist-v2:personal')),'1');
  await author.close();

  // An older laptop copy can have unrelated edits while both watch histories
  // still match the earlier author publication.
  await p.reload({waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>window.AstravaNext&&findItem(44)?.item.watched.length===5&&findItem(79)?.item.watched.length===3);
  await p.locator('#historyBtn').click();
  assert.equal(await p.locator('#historyApplyWatchUpdate').isVisible(),false);
  assert.match(await p.locator('#historySummary').textContent(),/Своя копия.*114/);
  assert.equal(await p.evaluate(()=>findItem(44).item.watched.filter(w=>w.rewatch).length),4);
  assert.equal(await p.evaluate(()=>findItem(79).item.watched.filter(w=>w.date==='29.11.2026').length),1);
  assert.equal(await p.evaluate(()=>watchMinutes(findItem(69).item.watched[0])),263,'the update keeps unrelated edits');
  await p.evaluate(()=>flushMirrors());

  assert.deepEqual(errors,[]);assert.deepEqual(await p.evaluate(()=>window.cspProblems),[]);
  console.log((live?'Published':'Local')+' watch time PASS: 79 titles, 838h53, sources, four sizes, editable copy, manual arithmetic, localStorage/IndexedDB, reload, export/import, explicit zero, validation, catalog reset, anime override, unchanged dates and CSP.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
